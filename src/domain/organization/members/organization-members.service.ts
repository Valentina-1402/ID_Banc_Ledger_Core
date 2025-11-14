import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { APP_REPOSITORIES } from '../../../core/constants';
import OrganizationMemberModel from '../../../core/database/models/organization-member.model';
import OrganizationModel from '../../../core/database/models/organization.model';
import UserModel from '../../../core/database/models/user.model';
import { AppException, AppInputException } from '../../../core/exceptions';
import {
  API_ORGANIZATION_MEMBER_ROLE,
  ORGANIZATION_MEMBER_ROLE,
  ORGANIZATION_MEMBER_STATUS,
} from '../../../core/types/enums';
import { EmailService } from '../../notification/email/email.service';
import { jwtConstants } from '../../auth/constants';
import { UserService } from '../../user/user.service';
import {
  AddOrganizationMemberDto,
  OrganizationMemberInviteDto,
} from '../dto/create-organization.dto';
import { OrganizationMemberRepository } from '../../../core/database/repositories/organization-member.repo';
import { OrganizationRepository } from '../../../core/database/repositories/organization.repo';

@Injectable()
export class OrganizationMemberService {
  private readonly logger = new Logger(OrganizationMemberService.name);
  constructor(
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION_MEMBERS)
    private readonly organizationMemberRepository: OrganizationMemberRepository,
    private jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly userService: UserService,
  ) {}
  async getOrganizationMembers(
    organizationId: string,
  ): Promise<OrganizationMemberModel[]> {
    const members = await this.organizationMemberRepository.findAll({
      where: { organizationId },
      include: [UserModel],
    });
    return members;
  }

  async getOrganizationMember(organizationId: string, memberId: string) {
    const members = await this.organizationMemberRepository.findOne({
      where: { organizationId, id: memberId },
    });
    return members;
  }

  async editOrganizationMemberRole(
    organizationId: string,
    memberId: string,
    params: {
      role: API_ORGANIZATION_MEMBER_ROLE;
      status: ORGANIZATION_MEMBER_STATUS;
    },
    orgAdminRole: OrganizationMemberModel['role'],
  ) {
    const member = await this.organizationMemberRepository.findOne({
      where: { organizationId, id: memberId },
    });
    if (!member) throw new AppInputException('member not found');
    if (member.role === ORGANIZATION_MEMBER_ROLE.OWNER) {
      throw new ForbiddenException('owner role cannot be updated');
    }
    if (
      orgAdminRole === ORGANIZATION_MEMBER_ROLE.ADMIN ||
      orgAdminRole === ORGANIZATION_MEMBER_ROLE.OWNER ||
      orgAdminRole === ORGANIZATION_MEMBER_ROLE.DEVELOPER
    ) {
      await member.update({
        role: params.role ? params.role : member.role,
        status: params.status ? params.status : member.status,
      });
      return member;
    }
    throw new ForbiddenException(
      'only admins, developers and owners can update member role',
    );
  }

  async deleteOrganizationMember(
    organizationId: string,
    memberId: string,
    userId: string,
  ) {
    const member = await this.organizationMemberRepository.findOne({
      where: { organizationId, id: memberId, userId },
    });
    if (!member) throw new AppInputException('member not found');

    await member.destroy();
    return true;
  }

  async getOrganizationOwner(organizationId: string): Promise<UserModel> {
    const orgOwner = await this.organizationMemberRepository.findOne({
      where: {
        organizationId,
        role: ORGANIZATION_MEMBER_ROLE.OWNER,
      },
    });

    if (!orgOwner) {
      throw new AppInputException(
        'Organization Owner membership does not exist!!!',
      );
    }

    if (!orgOwner.dataValues.user) {
      throw new AppInputException('Organization owner does not exist!!!');
    }

    return orgOwner.dataValues.user;
  }

  private async checkIfOrgOwner(organizationId: string, ownerId: string) {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId, ownerId },
    });
    if (!organization) throw new AppInputException('organization not found');
    return organization;
  }

  private async sendInviteEmail(
    params: OrganizationMemberInviteDto,
    organization: OrganizationModel,
    memberId: string,
  ) {
    const token = this.jwtService.sign(
      {
        email: params.email,
        organizationId: organization.id,
        role: params.role,
        firstName: params.firstName,
        lastName: params.lastName,
        memberId,
      },
      { secret: jwtConstants.secret, expiresIn: '7d' },
    );
    this.emailService
      .sendOrganizationInvite({
        email: params.email,
        organizationName: organization.name,
        url: params.url,
        token,
      })
      .then(() => {
        this.logger.debug(`Org Invite sent to ${params.email}`);
      })
      .catch((e) => {
        this.logger.error(
          `Org Invite not sent to ${params.email}, error: ${e.message}`,
        );
      });
  }

  async reSendOrganizationInvite(
    organizationId: string,
    ownerId: string,
    params: OrganizationMemberInviteDto,
  ) {
    try {
      const organization = await this.checkIfOrgOwner(organizationId, ownerId);

      let existingMember = await this.organizationMemberRepository.findOne({
        where: { organizationId, email: params.email },
      });
      const existingUser = await this.userService.findByEmail(params.email);
      if (!existingMember && existingUser) {
        existingMember = await this.organizationMemberRepository.findOne({
          where: { organizationId, userId: existingUser?.id },
        });
      }
      const currentDate = new Date();
      if (existingMember) {
        if (existingMember.status === ORGANIZATION_MEMBER_STATUS.ACTIVE) {
          throw new AppException('member already active');
        } else {
          const existingMemberCreatedAt = new Date(existingMember.createdAt);
          const differenceInMs =
            currentDate.getTime() - existingMemberCreatedAt.getTime();
          const differenceInDays = differenceInMs / (1000 * 60 * 60 * 24);
          const moreThan7days = differenceInDays >= 7;
          if (moreThan7days) {
            await existingMember.update({
              dateSent: new Date(),
              status: ORGANIZATION_MEMBER_STATUS.INVITED,
            });
            this.sendInviteEmail(params, organization, existingMember.id);

            return { status: 'sent' };
          }
          throw new AppException('invite already sent');
        }
      }

      const member = await this.organizationMemberRepository.create({
        organizationId,
        email: params.email,
        role: params.role,
        status: ORGANIZATION_MEMBER_STATUS.INVITED,
        firstName: params.firstName,
        lastName: params.lastName,
        dateSent: new Date(),
        userId: existingUser?.id || null,
      });
      this.sendInviteEmail(params, organization, member.id);

      return { status: 'sent' };
    } catch (error) {
      throw new AppException(error);
    }
  }

  async acceptOrganizationInvite(token: string, userId: string) {
    const { role, organizationId, memberId } = await this.verifyOrgInviteToken(
      token,
    );
    const user = await this.userService.findById(userId);
    if (!user) throw new AppInputException('user not found');
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) throw new AppInputException('organization not found');
    const orgMember = await this.organizationMemberRepository.findOne({
      where: {
        id: memberId,
        organizationId,
      },
    });
    if (!orgMember) throw new AppInputException('member not found');
    if (orgMember.status === ORGANIZATION_MEMBER_STATUS.ACTIVE) {
      throw new AppInputException('member already exist and is active');
    }
    await orgMember.update({
      userId,
      role: role,
      status: 'active',
    });

    return true;
  }

  async getMemberByUserId(userId: string) {
    const member = await this.organizationMemberRepository.findOne({
      where: { userId },
    });
    return member;
  }

  async inviteOrganizationMember(
    organizationId: string,
    params: AddOrganizationMemberDto,
  ) {
    try {
      const organization = await this.organizationRepository.findOne({
        where: { id: organizationId },
      });

      if (!organization)
        throw new BadRequestException('organization not found');

      const existingMember = await this.organizationMemberRepository.findOne({
        where: { organizationId, email: params.email },
      });

      if (existingMember) {
        throw new BadRequestException('member already exists, reinvite');
      }

      const user = await this.userService.findByEmail(params.email);

      const member = await this.organizationMemberRepository.create({
        organizationId,
        email: params.email,
        role: params.role,
        status: ORGANIZATION_MEMBER_STATUS.INVITED,
        firstName: params.firstName,
        lastName: params.lastName,
        dateSent: new Date(),
        userId: user?.id || null,
      });

      const token = this.jwtService.sign(
        {
          email: params.email,
          organizationId: organization.id,
          role: ORGANIZATION_MEMBER_ROLE.CUSTOMER_SUPPORT,
          firstName: params.firstName,
          lastName: params.lastName,
          memberId: member.id,
        },
        { secret: jwtConstants.secret, expiresIn: '7d' },
      );

      console.log(token);

      // send invite email
      this.emailService
        .sendOrganizationInvite({
          email: params.email,
          organizationName: organization.name,
          url: params.url,
          token,
        })
        .then(() => {
          this.logger.debug(`Org Invite sent to ${params.email}`);
        })
        .catch((e) => {
          console.log(e);
          this.logger.error(
            `Org Invite not sent to ${params.email}, error: ${e.message}`,
          );
        });

      return { status: 'sent' };
    } catch (error) {
      throw new AppException(error);
    }
  }

  private async verifyOrgInviteToken(token: string): Promise<{
    exp: number;
    iat: number;
    organizationId: string;
    organizationEmail: string;
    isVerified: boolean;
    email: string;
    role: ORGANIZATION_MEMBER_ROLE;
    firstName: string;
    lastName: string;
    memberId: string;
  }> {
    try {
      return this.jwtService.verify(token, { secret: jwtConstants.secret });
    } catch (e) {
      console.log('error', e)
      throw new Error('broken or expired invite');
    }
  }

  async createNewOrganizationMember({
    organizationId,
    email,
    role,
    status,
    firstName,
    lastName,
  }: {
    organizationId: string;
    userId: string;
    role: ORGANIZATION_MEMBER_ROLE;
    status: ORGANIZATION_MEMBER_STATUS;
    firstName?: string;
    lastName?: string;
    email: string;
  }) {
    let user = await this.userService.findByEmail(email);
    if (!user) {
      user = await this.userService.createUser({
        emailAddress: email,
        password: 'password',
        firstName,
        lastName,
      });
    }
    const member = await this.organizationMemberRepository.create({
      organizationId,
      email,
      role,
      status,
      firstName,
      lastName,
      dateSent: new Date(),
      userId: user?.id || null,
    });
    return member;
  }

  async isOrganizationMember(organizationId: string, userId: string) {
    const member = await this.organizationMemberRepository.findOne({
      where: { userId, organizationId },
    });
    return member ? true : false;
  }
}
