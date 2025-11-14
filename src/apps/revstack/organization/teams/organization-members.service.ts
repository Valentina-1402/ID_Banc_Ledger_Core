import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import {
  REVSTACK_MEMBER_ROLES,
  REVSTACK_MEMBER_STATUS,
} from "src/core/database/models/revstack-app-organization-members";
import { RevstackAppOrganizationMembersRepository } from "src/core/database/repositories/revstack/revstack-app-organization-members.repo";
import { RevstackUserService } from "../../user/user.service";
import { UserService } from "src/domain/user/user.service";
import { AppInputException } from "src/core/exceptions";
import { EmailService } from "src/domain/notification/email/email.service";
import { RevstackOrganizationService } from "../organization.service";
import { JwtService } from "@nestjs/jwt";
import RevstackAppOrganizationModel from "src/core/database/models/revstack-app-organization.model";
import RevstackAppUserModel from "src/core/database/models/revstack-app-user.model";
import { jwtConstants } from "src/domain/auth/constants";
import { UpdateRevstackOrganizationMember } from "../dtos/teams.dto";
import RevstackAppLocationsRepository from "src/core/database/repositories/revstack/revstack-app-locations.repo";
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from "src/core/utils/paginator/query-dto";

interface MemberData {
  revstackOrganizationId: string;
  memberId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  parentMemberId?: string;
}

@Injectable()
export class RevstackOrganizationMembersService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION_MEMBER)
    private readonly organizationMemberRepository: RevstackAppOrganizationMembersRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_LOCATION)
    private readonly locationRepository: RevstackAppLocationsRepository,
    private readonly revstackOrganizationService: RevstackOrganizationService,
    private readonly revstackUserService: RevstackUserService,
    private readonly userService: UserService,
    private mailService: EmailService,
    private jwtService: JwtService
  ) {}

  async inviteOrganizationMember(params: {
    revstackOrganizationId: string;
    email: string;
    firstName?: string;
    lastName?: string;
    url: string;
    role: REVSTACK_MEMBER_ROLES;
  }) {
    const organization = await this.revstackOrganizationService.findOrgById(
      params.revstackOrganizationId
    );
    if (!organization) throw new AppInputException("organization not found");

    const findExistingMember = await this.organizationMemberRepository.findOne({
      where: {
        email: params.email,
        revstackOrganizationId: params.revstackOrganizationId,
      },
    });
    if (
      findExistingMember &&
      findExistingMember.status === REVSTACK_MEMBER_STATUS.ACTIVE
    ) {
      throw new AppInputException("member already exists");
    } else if (
      findExistingMember &&
      findExistingMember.status === REVSTACK_MEMBER_STATUS.PENDING
    ) {
      const SEVEN_DAYS_IN_MS = 1000 * 60 * 60 * 24 * 7;
      const createdAt = new Date(findExistingMember.createdAt).getTime();
      const now = Date.now();
      if (now - createdAt > SEVEN_DAYS_IN_MS) {
        let existingParentMember;
        if (organization.parentOrganization) {
          existingParentMember =
            await this.organizationMemberRepository.findOne({
              where: {
                email: params.email,
                revstackOrganizationId: organization.parentOrganization,
              },
            });
        }
        await this.mailService.sendRevstackOrganizationInvite({
          email: params.email,
          organizationName: organization.name as string,
          url: params.url,
          token: await this.generateMemberToken({
            revstackOrganizationId: params.revstackOrganizationId,
            memberId: findExistingMember.id,
            email: params.email,
            parentMemberId: existingParentMember?.id,
          }),
        });
        return findExistingMember;
      }
      throw new AppInputException("member already invited");
    } else if (
      findExistingMember &&
      findExistingMember.status === REVSTACK_MEMBER_STATUS.INACTIVE
    ) {
      await findExistingMember.destroy();
    }

    const organizationMember = await this.organizationMemberRepository.create({
      revstackOrganizationId: params.revstackOrganizationId,
      role: params.role,
      status: REVSTACK_MEMBER_STATUS.PENDING,
      firstName: params.firstName,
      lastName: params.lastName,
      email: params.email,
    });

    await this.mailService.sendRevstackOrganizationInvite({
      email: params.email,
      organizationName: organization.name as string,
      url: params.url,
      token: await this.generateMemberToken({
        revstackOrganizationId: params.revstackOrganizationId,
        memberId: organizationMember.id,
        email: params.email,
      }),
    });

    return organizationMember;
  }

  async getOrganizationMembers(
    organizationId: string,
    query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    return await this.organizationMemberRepository
      .query({
        filter: {
          ...queryInput.filter,
          $and: [
            {
              revstackOrganizationId: organizationId,
              deletedAt: null,
            },
            {
              role: {
                $ne: REVSTACK_MEMBER_ROLES.OWNER,
              },
            },
          ],
        },
        pageNumber: queryInput.pageNumber,
        pageSize: queryInput.pageSize,
        order: queryInput.order,
      })
      .execute();
  }

  async getMemberById(memberId: string) {
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
      include: [
        {
          model: RevstackAppUserModel,
        },
      ],
    });
    if (!member) throw new AppInputException("cannot find member");
    const user = await this.userService.findUserById(
      member.dataValues.user.userId
    );
    return {
      ...member?.dataValues,
      revstackUser: member.dataValues.user,
      user: (user as any).dataValues,
    };
  }

  private async generateMemberToken(memberData: {
    revstackOrganizationId: string;
    memberId: string;
    email: string;
    firstName?: string;
    lastName?: string;
    parentMemberId?: string;
  }) {
    return this.jwtService.sign(memberData, {
      expiresIn: "7d",
      secret: jwtConstants.secret,
    });
  }

  async acceptInvite(token: string) {
    const memberData: MemberData = this.jwtService.verify(token, {
      secret: jwtConstants.secret,
    });
    const user = await this.revstackUserService.findRevstackUserByEmail(
      memberData.email
    );
    if (!user) {
      throw new AppInputException("user not found");
    }
    const member = await this.organizationMemberRepository.findOne({
      where: { email: memberData.email },
    });

    if (!member)
      throw new AppInputException("Member invitation with email not found");
    if (member.status === REVSTACK_MEMBER_STATUS.ACTIVE)
      throw new AppInputException("member already active");

    const updatedMember = await member.update({
      status: REVSTACK_MEMBER_STATUS.ACTIVE,
      revstackUserId: user.id,
    });

    if (memberData.parentMemberId) {
      const parentMember = await this.organizationMemberRepository.findOne({
        where: { id: memberData.parentMemberId },
      });
      if (!parentMember) return;
      await parentMember.update({
        status: REVSTACK_MEMBER_STATUS.ACTIVE,
        revstackUserId: user.id,
      });
    }
    return updatedMember;
  }

  async rejectInvite(token: string) {
    const memberData: MemberData = this.jwtService.verify(token, {
      secret: jwtConstants.secret,
    });
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberData.memberId },
    });
    if (!member) throw new AppInputException("member not found");
    if (member.status === REVSTACK_MEMBER_STATUS.ACTIVE)
      throw new AppInputException("member already active");
    const updatedMember = await member.update({
      status: REVSTACK_MEMBER_STATUS.INACTIVE,
    });
    return updatedMember;
  }

  async updateMemberStatus(memberId: string, status: REVSTACK_MEMBER_STATUS) {
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) throw new AppInputException("member not found");
    const updatedMember = await member.update({
      status,
    });
    return updatedMember;
  }

  async updateOrganizationMember(
    memberId: string,
    params: UpdateRevstackOrganizationMember
  ) {
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) throw new AppInputException("member not found");
  

    if (params.email !== member.email) {
      if (member.status === "active" )
        throw new AppInputException("member cannot be edited");
      const findExistingMember =
        await this.organizationMemberRepository.findOne({
          where: {
            email: params.email,
            revstackOrganizationId: member.revstackOrganizationId,
          },
        });
      const org = await this.revstackOrganizationService.findOrgByRevstackOrgId(
        member.revstackOrganizationId
      );
      if (findExistingMember)
        throw new AppInputException("member already exists");
      await this.mailService.sendRevstackOrganizationInvite({
        email: params.email,
        organizationName: org?.name as string,
        url: params.url,
        token: await this.generateMemberToken({
          revstackOrganizationId: member.revstackOrganizationId,
          memberId: member.id,
          email: params.email,
        }),
      });
    }
    const updatedMember = await member.update({
      ...params,
    });
    return updatedMember;
  }

  // add member to location
  async addMemberToLocation(data: {
    memberId: string;
    locationId: string;
    organizationId: string;
    url: string;
  }) {
    const { memberId, locationId, organizationId, url } = data;
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) throw new NotFoundException("member not found");

    // check location
    const location = await this.locationRepository.findOne({
      where: { id: locationId },
    });
    if (!location) throw new NotFoundException("location not found");
    const organization = await this.revstackOrganizationService.findOrgById(
      organizationId
    );
    if (!organization)
      throw new NotFoundException("parent organization not found");
    const locationMember = await this.organizationMemberRepository.create({
      revstackOrganizationId: location.organizationId,
      role: member.role,
      status: member.status,
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      revstackUserId:
        member.status === REVSTACK_MEMBER_STATUS.ACTIVE
          ? member.revstackUserId
          : null,
    });

    if (member.status === REVSTACK_MEMBER_STATUS.ACTIVE) {
      await this.mailService.sendRevstackLocationOrganizationInviteToLocation({
        email: member.email,
        organizationName: organization.name || location.name,
        locationName: location.name,
        url,
      });
    } else {
      await this.mailService.sendRevstackOrganizationInvite({
        email: member.email,
        organizationName: organization.name as string,
        url,
        token: await this.generateMemberToken({
          revstackOrganizationId: location.organizationId,
          memberId: locationMember.id,
          email: member.email,
          firstName: member.firstName,
          lastName: member.lastName,
        }),
      });
    }
    return locationMember;
  }

  async updateMemberRole(memberId: string, role: REVSTACK_MEMBER_ROLES) {
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) throw new AppInputException("member not found");
    const updatedMember = await member.update({
      role,
    });
    return updatedMember;
  }

  async deleteOrganizationMember(memberId: string) {
    const member = await this.organizationMemberRepository.findOne({
      where: { id: memberId },
    });
    if (!member) throw new AppInputException("member not found");

    await member.destroy();
    return member;
  }

  // create a member
  async createMember(params: {
    revstackOrganizationId: string;
    revstackUserId: string;
    role: REVSTACK_MEMBER_ROLES;
  }) {
    return this.organizationMemberRepository.create({
      revstackOrganizationId: params.revstackOrganizationId,
      revstackUserId: params.revstackUserId,
      role: params.role,
      status: REVSTACK_MEMBER_STATUS.ACTIVE,
    });
  }

  async isOrganizationMember(revstackOrganizationId: string, userId: string) {
    const organization = await this.revstackOrganizationService.findOrgById(
      revstackOrganizationId
    );
    const member = await this.organizationMemberRepository.findOne({
      where: {
        revstackOrganizationId,
        revstackUserId: userId,
      },
    });


    let parentOrganizationMember;
    if (organization?.parentOrganization) {
      parentOrganizationMember =
        await this.organizationMemberRepository.findOne({
          where: {
            revstackOrganizationId: organization?.parentOrganization,
            revstackUserId: userId,
          },
        });
    }

    return !!member || !!parentOrganizationMember;
  }

  async findUserOrganization(userId: string) {
    const organizations = await this.organizationMemberRepository.findOne({
      where: {
        revstackUserId: userId,
      },
      include: [
        {
          model: RevstackAppOrganizationModel,
        },
        {
          model: RevstackAppUserModel,
        },
      ],
    });
    return organizations;
  }
}
