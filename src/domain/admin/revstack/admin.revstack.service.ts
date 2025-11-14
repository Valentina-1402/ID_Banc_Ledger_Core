import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import RevstackAppBusinessBankAccountRepository from 'src/core/database/repositories/revstack/revstack-app-business-accounts.repo';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import { AppInputException } from 'src/core/exceptions';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { RevstackAppUserRepository } from 'src/core/database/repositories/revstack/revstack-app-user.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { Op } from 'sequelize';

@Injectable()
export class AdminRevstackService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_BUSINESS_BANK_ACCOUNT)
    private readonly businessAccountRepository: RevstackAppBusinessBankAccountRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_USER)
    private readonly revstackUserRepo: RevstackAppUserRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    private readonly authenticatorService: AuthenticatorService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
  ) {}

  async updateRevstackUserEmail(params: {
    oldEmail: string;
    newEmail: string;
  }) {
    const user = await this.userRepository.findOne({
      where: {
        emailAddress: params.oldEmail,
      },
    });
    if (!user) {
      throw new AppInputException('User not found');
    }
    const revstackUser = await this.revstackUserRepo.findOne({
      where: { 
        [Op.or]: [
          { email: params.oldEmail },
          { userId: user.id },
        ]
      },
    });
    if (revstackUser) {
      revstackUser.email = params.newEmail;
      await revstackUser.save();
    }
    const newUser = await this.userRepository.findOne({
      where: {
        emailAddress: params.newEmail,
      }
    });
    if (newUser) {
      throw new AppInputException('User with new email already exists');
    }
    user.emailAddress = params.newEmail; 
    await user.save();

    return user;
  }
}
