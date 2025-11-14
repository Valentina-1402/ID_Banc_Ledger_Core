/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import {
  CreateRevStackOrganizationResponse,
  CreateRevstackOrganizationDTO,
  UpdateBaseOrganizationDto,
} from '../dto/organization.dto';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { AppException, AppInputException } from 'src/core/exceptions';
import { RevstackUserService } from '../user/user.service';
import { OrganizationResponse } from 'src/core/http/responses/models/organization.response';
import { RevstackWalletService } from '../wallet/wallet.service';
import { REVSTACK_MEMBER_ROLES } from 'src/core/database/models/revstack-app-organization-members';
import { RevstackAppOrganizationMembersRepository } from 'src/core/database/repositories/revstack/revstack-app-organization-members.repo';
import { RevstackNotificationService } from '../notification/revstack-notification.service';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { Op } from 'sequelize';
import RevstackAppLocationsRepository from 'src/core/database/repositories/revstack/revstack-app-locations.repo';
import generateApiKey from 'generate-api-key';
import {
  CreateRevstackBusinessBankAccountDto,
  CreateRevstackOrganizationWebhookDto,
  UpdateRevstackBusinessBankAccountDto,
  UpdateRevstackOrganizationWebhookDto,
} from './dtos';
import RevstackAppBusinessBankAccountRepository from 'src/core/database/repositories/revstack/revstack-app-business-accounts.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { AuthenticatorService } from 'src/domain/auth/authenticator/authenticator.service';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { APP_LABELS } from 'src/core/types/apps';
import * as crypto from 'crypto';

@Injectable()
export class RevstackOrganizationService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION_MEMBER)
    private readonly organizationMemberRepository: RevstackAppOrganizationMembersRepository,
    private readonly orgService: OrganizationService,
    private readonly revstackUserService: RevstackUserService,
    private readonly revstackWalletService: RevstackWalletService,
    private readonly revstackNotification: RevstackNotificationService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private customerRepository: RevstackCustomerRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_LOCATION)
    private readonly locationRepository: RevstackAppLocationsRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_BUSINESS_BANK_ACCOUNT)
    private readonly businessAccountRepository: RevstackAppBusinessBankAccountRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    private readonly authenticatorService: AuthenticatorService,
    private readonly svixIntegrationEventService: SvixIntegrationEventBusService,
  ) {}

  async onboardOrganization(
    params: CreateRevstackOrganizationDTO,
  ): Promise<CreateRevStackOrganizationResponse> {
    let revstackOrganization;
    let organization;

    const revstackUser = await this.revstackUserService.findRevstackUserById(
      params.userId,
    );

    if (!revstackUser) throw new AppInputException('Revstack User not found');

    const user = await this.revstackUserService.findUserByRevstackUserId(
      revstackUser?.userId,
    );

    if (!user) throw new AppInputException('User does not exist');

    const org = await this.orgService.findByEmail(params.email);

    const apiKey = generateApiKey({
      method: 'uuidv4',
      dashes: false,
      name: `${params.name} secret key`,
    });

    if (org) {
      revstackOrganization = await this.revstackOrgRepo.create({
        organizationId: org.id,
        revstackUserId: params.userId,
        branches: params.branches,
        documents: params.documents,
        principalShareholder: params.principalShareholder,
        directors: params.directors,
        parentOrganization: params.parentOrganization,
        apiKey: apiKey,
      });
    } else {
      organization = await this.orgService.createOrganization(
        {
          name: params.name,
          website: params.website,
        },
        user.id,
      );

      await this.orgService.updateOrganization(
        {
          email: params.email,
          phoneNumber: params.phoneNumber,
          address: params.address,
          state: params.state,
          type: params.type,
        },
        organization.id,
        user.id,
      );

      revstackOrganization = await this.revstackOrgRepo.create({
        organizationId: organization.id,
        revstackUserId: params.userId,
        branches: params.branches,
        documents: params.documents,
        principalShareholder: params.principalShareholder,
        directors: params.directors,
        parentOrganization: params.parentOrganization,
        apiKey: apiKey,
      });
    }

    await this.revstackUserService.setRevstackOrganizationId(
      params.userId,
      revstackOrganization.id,
    );

    const { nubanAccountNumber } =
      await this.revstackWalletService.createOrganizationSettlementWallet({
        accountName: `Revstack - ${organization?.name} Settlement Wallet`,
        organizationId: revstackOrganization.id,
      });

    const owner = await this.organizationMemberRepository.findOne({
      where: {
        revstackOrganizationId: revstackOrganization.id,
        revstackUserId: params.userId,
        role: REVSTACK_MEMBER_ROLES.OWNER,
      },
    });
    if (!owner) {
      await this.organizationMemberRepository.create({
        revstackOrganizationId: revstackOrganization.id,
        revstackUserId: params.userId,
        role: REVSTACK_MEMBER_ROLES.OWNER,
      });
    }

    const response = {
      id: revstackOrganization.id,
      name: organization?.name,
      organizationId: revstackOrganization.id,
      ownerId: revstackOrganization.revstackUserId,
    };

    await this.revstackNotification.onboardingNotification({
      name: params.name,
      email: params.email,
      nubanAccountNumber,
      bank: 'sterling',
      merchant: organization?.name ?? '',
    });

    return response;
  }

  async regenerateApiKey(orgId: string) {
    const primaryOrg = await this.revstackOrgRepo.findOne({
      where: { id: orgId },
    });

    if (!primaryOrg)
      throw new AppException('Organization does not exist on Revstack');

    const organization = await this.findOrgByRevstackOrgId(
      primaryOrg.organizationId,
    );

    if (!organization)
      throw new AppException('Organization does not exist on Revstack');

    const apiKey = generateApiKey({
      method: 'uuidv4',
      dashes: false,
      name: `${organization.name} secret key`,
    });

    await primaryOrg.update({
      apiKey,
    });
    return { apiKey };
  }

  async getAllLocationOrganizations(parentOrganizationId: string) {
    const parentOrg = await this.revstackOrgRepo.findOne({
      where: {
        id: parentOrganizationId,
      },
    });
    if (!parentOrg)
      throw new AppException('Organization does not exist on Revstack');

    const locationOrganizations = await this.revstackOrgRepo.findAll({
      where: {
        parentOrganization: parentOrganizationId,
      },
    });

    return locationOrganizations;
  }

  // This service gets a organization from the core system using the revstack organization ID
  async findOrgByRevstackOrgId(
    orgId: string,
  ): Promise<OrganizationResponse | undefined> {
    const org = await this.orgService.findById(orgId);

    return org;
  }

  async findOrgById(orgId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        id: orgId,
      },
    });

    if (!revstackOrg)
      throw new AppException('Organization does not exist on Revstack');

    const org = await this.orgService.findById(revstackOrg.organizationId);

    return {
      ...org,
      organizationId: revstackOrg.organizationId,
      parentOrganization: revstackOrg.parentOrganization,
      id: revstackOrg.id,
      branches: revstackOrg.branches,
      directors: revstackOrg.directors,
      documents: revstackOrg.documents,
    };
  }

  async findRevstackOrgById(orgId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: orgId },
    });

    if (!revstackOrg) throw new AppInputException('Org not on revstack.');

    const organization = await this.orgService.findById(
      revstackOrg.organizationId,
    );

    return { ...revstackOrg?.dataValues, organization };
  }

  async baseOrganization(orgId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: { id: orgId },
    });
    if (!revstackOrg)
      throw new AppException('Organization does not exist on Revstack');
    const organization = await this.orgService.findById(
      revstackOrg.organizationId,
    );

    return organization;
  }

  async getTotalOrgCustomers(orgId: string): Promise<{ total: number }> {
    const organization = await this.findOrgById(orgId);
    let where: any = {
      organizationId: organization.id,
    };
    if (!organization.parentOrganization) {
      const childrenOrgs = this.getAllLocationOrganizations(orgId);
      const childrenIds = (await childrenOrgs).map((x) => x.id);
      where = {
        organizationId: {
          [Op.in]: [...childrenIds, organization.id],
        },
      };
    }

    const customers = await this.customerRepository.findAll({
      where,
    });
    return { total: customers.length };
  }

  async updateOrg(orgId: string, details: UpdateBaseOrganizationDto) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        id: orgId,
      },
    });

    if (!revstackOrg)
      throw new AppException('Organization does not exist on Revstack');

    await this.orgService.updateOrganization(
      {
        ...details,
      },
      revstackOrg.organizationId,
    );

    if (revstackOrg.parentOrganization) {
      const location = await this.locationRepository.findOne({
        where: { organizationId: orgId },
      });
      if (!location) {
        throw new Error('Location not found');
      }

      return location.update({ ...details });
    }
    return true;
  }

  async createBankAccountInfo(
    params: CreateRevstackBusinessBankAccountDto,
    organizationId: string,
  ) {
    const revstackOrg = await this.getRevstackOrgByOrgId(organizationId);
    // create payload
    const payload: any = {
      bankName: params.bankName,
      accountName: params.accountName,
      accountNumber: params.accountNumber,
    };
    const account = await this.businessAccountRepository.findOne({
      where: {
        ...payload,
        organizationId: revstackOrg.id,
      },
    });
    if (account) throw new AppInputException('Duplicate entry not allowed.');
    payload.organizationId = revstackOrg.id;
    payload.bankCode = params.bankCode ?? '';

    const accountCreated = await this.businessAccountRepository.create(payload);

    return accountCreated;
  }

  async updateBankAccountInfo(
    params: UpdateRevstackBusinessBankAccountDto,
    organizationId: string,
  ) {
    const revstackOrg = await this.getRevstackOrgByOrgId(organizationId);
    const account = await this.businessAccountRepository.findOne({
      where: {
        id: params.accountId,
        organizationId: revstackOrg.id,
      },
    });
    if (!account)
      throw new AppInputException(
        'Bank account not found for this organization.',
      );
    account.bankName = params.bankName ?? account.bankName;
    account.accountName = params.accountName ?? account.accountName;
    account.accountNumber = params.accountNumber ?? account.accountNumber;
    account.bankCode = params.bankCode ?? account.bankCode;
    await account.save();

    return account;
  }

  async removeBankAccountInfoById(params: {
    accountId: string;
    organizationId: string;
    otpCode: string;
  }) {
    const revstackOrg = await this.getRevstackOrgByOrgId(params.organizationId);
    // has account with id?
    const account = await this.businessAccountRepository.findOne({
      where: {
        id: params.accountId,
        organizationId: revstackOrg.id,
      },
    });
    if (!account)
      throw new AppInputException(
        'Bank account does not exists for this organization with this accountID',
      );

    // verify otp
    await this.verifyOtpCode(revstackOrg.organizationId, params.otpCode);

    // is default
    if (account.isDefault)
      throw new AppInputException(
        'Cannot delete a default bank account details.',
      );

    await account.destroy();

    return account;
  }

  async setDefaultBankAccountById(params: {
    accountId: string;
    organizationId: string;
    otpCode: string;
  }) {
    const revstackOrg = await this.getRevstackOrgByOrgId(params.organizationId);
    // has account with id?
    const account = await this.businessAccountRepository.findOne({
      where: {
        id: params.accountId,
        organizationId: revstackOrg.id,
      },
    });
    if (!account)
      throw new AppInputException(
        'Bank account does not exists for this organization with this accountID',
      );

    // verify otp
    await this.verifyOtpCode(revstackOrg.organizationId, params.otpCode);

    // find default account
    const defaultAccount = await this.businessAccountRepository.findOne({
      where: {
        organizationId: revstackOrg.id,
        isDefault: true,
      },
    });
    if (defaultAccount) {
      defaultAccount.isDefault = false;
      await defaultAccount.save();
    }
    account.isDefault = true;
    await account.save();

    return account;
  }

  async getDefaultBankAccount(organizationId: string) {
    const revstackOrg = await this.getRevstackOrgByOrgId(organizationId);

    const account = await this.businessAccountRepository.findOne({
      where: {
        organizationId: revstackOrg.id,
        isDefault: true,
      },
    });

    if (!account)
      throw new AppInputException(
        'No default bank account for this organization',
      );

    return account;
  }

  async listBankAccounts(organizationId: string) {
    const revstackOrg = await this.getRevstackOrgByOrgId(organizationId);

    const accounts = await this.businessAccountRepository.findAll({
      where: {
        organizationId: revstackOrg.id,
      },
    });
    return accounts ?? [];
  }

  async createOrgWebhook(params: CreateRevstackOrganizationWebhookDto) {
    const revstackOrg = await this.getRevstackOrgByOrgId(params.organizationId);
    if (revstackOrg.webHookUrl && revstackOrg.webHookUrl.length > 0) throw new AppInputException('Web hook already exists');

    const findOrg = await this.orgService.findById(revstackOrg.organizationId);
    if (!findOrg) throw new AppInputException('Organization does not exist.');

    await this.svixIntegrationEventService.createWebhook({
      appId: APP_LABELS.REVSTACK_APP,
      organizationId: revstackOrg.organizationId,
      callbackUrl: params.callbackUrl,
      webhookName: `Revstack - ${findOrg.name}`,
      secretKey: params.secretKey,
    });

    revstackOrg.webHookUrl = params.callbackUrl;
    revstackOrg.webHookSecretKey = params.secretKey;
    await revstackOrg.save();

    return revstackOrg;
  }

  async updateOrgWebhook(params: UpdateRevstackOrganizationWebhookDto) {
    const revstackOrg = await this.getRevstackOrgByOrgId(params.organizationId);
    if (!revstackOrg.webHookUrl) throw new AppInputException('Web hook does not exist.');

    const findOrg = await this.orgService.findById(revstackOrg.organizationId);
    if (!findOrg) throw new AppInputException('Organization does not exist.');

    const hash = crypto
        .createHmac('sha256', revstackOrg.webHookSecretKey)
        .update(`${revstackOrg.organizationId.toString()}${params.callbackUrl}`)
        .digest('hex');
    await this.svixIntegrationEventService.updateWebhookUrl({
      appId: APP_LABELS.REVSTACK_APP,
      organizationId: revstackOrg.organizationId,
      callbackUrl: params.callbackUrl,
      hash,
    });

    revstackOrg.webHookUrl = params.callbackUrl;
    await revstackOrg.save();

    return revstackOrg;
  }

  // Helper method for revstack orgs
  async getRevstackOrgByOrgId(organizationId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        [Op.or]: [{ id: organizationId }, { organizationId }],
      },
    });
    if (!revstackOrg)
      throw new AppInputException('Not a revstack organization');
    return revstackOrg;
  }

  private async verifyOtpCode(organizationId: string, otpCode: string) {
    const organization = await this.organizationRepository.findByPk(
      organizationId,
    );
    if (!organization)
      throw new AppInputException('Organization does not exists.');
    const verified = await this.authenticatorService.verify2FA({
      userId: organization.ownerId,
      token: otpCode,
    });
    if (!verified) throw new AppInputException('2FA Verification failed.');
    return true;
  }

  // async getOrgTransactionAggregations(
  //   orgId: string,
  // ): Promise<{ total: number; volume: number }> {
  //   const posAggregations =
  //     this.posService.getOrgPOSTransactionAggregations(orgId);

  //   const walletAggregation = posAggregations;
  //   return walletAggregation;
  // }

  // async updateOrgainzation(id: string, params: UpdateRevs) {
  //   const revstackUser = await this.revstackOrgRepo.findOne({ where: { id } });

  //   if (revstackUser)
  //     throw new AppException('Organization does not exist on Revstack');

  //   await this.orgService.updateOrganization;
  // }
}
