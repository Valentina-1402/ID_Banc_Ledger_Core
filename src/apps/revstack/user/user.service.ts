import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import RevstackAppUserModel from 'src/core/database/models/revstack-app-user.model';
import { RevstackAppUserRepository } from 'src/core/database/repositories/revstack/revstack-app-user.repo';
import { AppInputException } from 'src/core/exceptions';
import { UserRepresentation } from 'src/core/types/models/user.representation';
import { UserService } from 'src/domain/user/user.service';
import { UpdateRevstackUserDTO } from '../dto/user.dto';
import { RevstackAppOrganizationMembersRepository } from 'src/core/database/repositories/revstack/revstack-app-organization-members.repo';
import RevstackAppOrganizationModel from 'src/core/database/models/revstack-app-organization.model';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';

@Injectable()
export class RevstackUserService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_USER)
    private readonly revstackUserRepo: RevstackAppUserRepository,
    private readonly userService: UserService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private customerRepository: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION_MEMBER)
    private readonly organizationMemberRepository: RevstackAppOrganizationMembersRepository,
    private readonly organizationService: OrganizationService,
    private readonly authenticatorService: AuthenticatorService,
  ) {}

  async createUser(
    userId: string,
    email: string,
  ): Promise<RevstackAppUserModel> {
    const existingUser = await this.revstackUserRepo.findOne({
      where: {
        userId,
      },
    });

    if (existingUser) {
      throw new AppInputException('User already exists on Revstack');
    }

    const user = await this.revstackUserRepo.create({ userId, email });
    return user;
  }

  async setRevstackOrganizationId(
    userId: string,
    organizationId: string,
  ): Promise<RevstackAppUserModel> {
    const existingUser = await this.revstackUserRepo.findOne({
      where: {
        id: userId,
      },
    });

    if (!existingUser) {
      throw new AppInputException('User not found');
    }

    const user = existingUser.update({
      revstackOrganizationId: organizationId,
    });

    return user;
  }

  async findById(userId: string) {
    const existingUser = await this.revstackUserRepo.findOne({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new AppInputException('User not found');
    }

    const existingUserId = existingUser.userId;
    const user = await this.findUserByRevstackUserId(existingUserId);
    const organizations = await this.organizationMemberRepository.findAll({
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

    const modifiedOrgs =  (await Promise.all(
      organizations.map(async (org) => {
        if (!org.organization) return null;
        const baseOrganization = await this.organizationService.findById(
          org.organization?.organizationId
        );
        if (!baseOrganization) {
          return null;
        }
        return {
          name: baseOrganization?.name,
          id: baseOrganization?.id,
          revstackOrganizationId: org.organization?.id,
          role: org.role,
          isLocation: !!org.organization.parentOrganization,
          state: baseOrganization?.state,
          address: baseOrganization?.address,
          website: baseOrganization?.website,
          apiKey: org.organization.apiKey,
          isOwner: baseOrganization?.ownerId === existingUserId,
          webhookUrl: org.organization?.webHookUrl,
          webhookSecretKey: org.organization?.webHookSecretKey,
        };
      })
    )).filter(x => x !== null);

    const customerAt = await this.customerRepository.findAll({
      where: {
        userId,
      },
    });

    return {
      user: {
        ...user,
        id: existingUser.id,
        baseUserId: existingUserId,
        is2FaVerified: existingUser.isTwoFaVerified,
      },
      organizations: modifiedOrgs,
      customerAt,
    };
  }

  async findByEmail(email: string): Promise<UserRepresentation> {
    const existingUser = await this.userService.findByEmail(email);

    if (!existingUser) {
      throw new AppInputException('User not found');
    }

    return existingUser;
  }

  async findRevstackUserById(userId: string) {
    const existingUser = await this.revstackUserRepo.findOne({
      where: { id: userId },
    });

    return existingUser;
  }

  async findRevstackUserByPhone(phone: string) {
    const user = await this.userService.findByPhoneNumber(phone);
    const revstackUser = await this.revstackUserRepo.findOne({
      where: { userId: user?.id },
    });
    if (!revstackUser) {
      throw new AppInputException('User not found');
    }

    return user;
  }

  async findRevstackUserByUserId(userId: string) {
    const existingUser = await this.revstackUserRepo.findOne({
      where: { userId },
      include: ['user'],
    });

    return existingUser;
  }

  async findRevstackUserByEmail(email: string) {
    const existingUser = await this.revstackUserRepo.findOne({
      where: { email },
    });

    return existingUser;
  }

  // This service gets a user from the core system using the revstack ID
  async findUserByRevstackUserId(
    userId: string,
  ): Promise<UserRepresentation | undefined> {
    const user = await this.userService.findById(userId);
    if (!user) throw new AppInputException('User not found');

    return user;
  }

  async updateUser(id: string, params: UpdateRevstackUserDTO) {
    const revstackUser = await this.revstackUserRepo.findOne({
      where: { id },
    });

    if (!revstackUser) {
      throw new AppInputException('User not found');
    }
    const user = await this.findUserByRevstackUserId(revstackUser.userId);

    if (user) {
      const resp = await this.userService.updateUserProfile(user.id, params);

      return resp;
    }
  }

  async updateUserPassword(params: {
    newPassword: string;
    emailAddress: string;
  }) {
    const resp = await this.userService.updateUserPassword(params);

    return resp;
  }

  async verify2Fa(id: string, token: string) {
    const revstackUser = await this.revstackUserRepo.findOne({
      where: { id },
    });

    if (!revstackUser) {
      throw new AppInputException('User not found');
    }
    const user = await this.findUserByRevstackUserId(revstackUser.userId);

    if (!user) {
      throw new AppInputException('User not found');
    }

    const verified = await this.authenticatorService.verify2FA({
      userId: user.id,
      token: token,
    });

    revstackUser.isTwoFaVerified = verified.validated;
    revstackUser.save();
    return verified;
  }
}
