/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { RevstackCustomerRepository } from 'src/core/database/repositories/revstack/customer/customer.repo';
import { RevstackCustomerService } from '../customer.service';
import { AppInputException } from 'src/core/exceptions';
import {
  AssignCardToCustomerByEmailDto,
  CreatePublicRevstackCustomerDto,
  CreatePublicRevstackCustomerWithWalletDto,
  CreatePublicRevstackOrganizationWebhookDto,
  DebitCustomerAccountDto,
  RevstackBusinessWalletWithdrawalDto,
  UpdatePublicRevstackOrganizationWebhookDto,
} from '../dtos/index.dto';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import { Op } from 'sequelize';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { RevstackAppWalletRepository } from 'src/core/database/repositories/revstack/revstack-app-wallet.repo';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { GruppService } from 'src/domain/wallet/wallet-providers/grupp/grupp.service';
import {
  HttpFullQuery,
  HttpResourceQuery,
} from 'src/core/utils/paginator/query-dto';
import RevstackAppBusinessBankAccountRepository from 'src/core/database/repositories/revstack/revstack-app-business-accounts.repo';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { UserService } from 'src/domain/user/user.service';
import { CustomerAppService } from 'src/apps/customer/customer.service';
import { AuthService } from 'src/domain/auth/auth.service';
import { RevstackOrganizationService } from '../../organization/organization.service';
import { RevstackLocationService } from '../../locations/locations.service';

@Injectable()
export class RevstackPublicCustomerService {
  constructor(
    @Inject(APP_REPOSITORIES.REVSTACK_APP_CUSTOMER)
    private customerRepository: RevstackCustomerRepository,
    private readonly customerService: RevstackCustomerService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    private readonly walletService: WalletService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_WALLET)
    private readonly revstackWalletRepo: RevstackAppWalletRepository,
    private readonly payedService: PayedService,
    private readonly gruppService: GruppService,
    private userService: UserService,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_BUSINESS_BANK_ACCOUNT)
    private readonly businessAccountRepository: RevstackAppBusinessBankAccountRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    private readonly customerAppService: CustomerAppService,
    private readonly authService: AuthService,
    private readonly revstackOrgService: RevstackOrganizationService,
    private readonly revstackLocationService: RevstackLocationService,
  ) {}
  // Create a customer (Should accept customer bvn or nin) a single customer should not have more than 3 accounts
  async createCustomer(
    organizationId: string,
    params: CreatePublicRevstackCustomerDto,
  ) {
    await this.getRevstackOrganization(organizationId) ;
    if (params.userId) {
      const user = await this.userService.findById(params.userId);
      if (!user) throw new AppInputException('No such user.');
    } else {
      if (!params.email && !params.phone)
        throw new AppInputException('Email or phone is required.');
      if (params.email) params.email = params.email.toLowerCase();
      let user = await this.userService.findByEmailOrPhoneNumber({
        emailAddress: params.email,
        phoneNumber: params.phone,
      });
      if (!user) {
        user = await this.userService.createUser({
          emailAddress: params.email,
          firstName: params.firstname,
          lastName: params.lastname,
          phoneNumber: params.phone,
        });
      }
      params.userId = user?.id;
    }
    const locationOrg = params?.locationOrganizationId ? await this.getRevstackOrganization(params?.locationOrganizationId): null
    const customer = await this.customerAppService.createCustomer({
      organizationId: locationOrg?.organizationId ?? organizationId,
      userId: params.userId ?? '',
    })
    if (!customer) throw new AppInputException('Customer could not be created.');
    const update: any = {};
    if (params.bvn) update.bvn = params.bvn;
    if (params.nin) update.nin = params.nin;
    await this.customerRepository.update(update, {
      where: {
        userId: params.userId,
      },
    });

    const revstackCustomer = await this.customerRepository.findOne({
      where: {
        userId: params.userId,
      },
    });

    return {...customer, customerId: revstackCustomer?.id ?? '', userId: params.userId,};

  }

  async createCustomerWithWallet (orgId: string,
    params: CreatePublicRevstackCustomerWithWalletDto) {
      const organization = await this.getRevstackOrganization(orgId)
      const organizationId = params.locationOrganizationId ?? organization.id
    const customer = await this.customerService.createCustomer(organizationId, {...params, type: 'individual', name: `${params.firstname} ${params.lastname}`}, null, true)
    if(params.pin){
      await this.authService.createUserPin(
        {
          pin: params.pin,
          userId: customer.userId ?? ''
        }
      )
    }

    return await this.getCustomerInfo(customer.id);
  }


  async getCustomerBalance(account: string, pin: string){
    const wallet = await this.walletService.getUserAccountByProvider(account)

    if(!wallet) throw new AppInputException('Wallet does not exist');
    const verifyPin = await this.authService.verifyUserPin(wallet.ownerId, pin)
    if(!verifyPin) throw new UnauthorizedException('Wrong user pin')
    return wallet;
  }

  // Assign a card to a customer by email
  async assignCustomerCard(params: AssignCardToCustomerByEmailDto) {
    const customer = await this.customerRepository.findOne({
      where: {
        email: params.email,
      },
    });
    if (!customer) throw new AppInputException('Customer does not exist.');
    const assignCard = await this.customerAppService.assignCardToCustomer({
      userId: customer.userId,
      cardPan: params.cardPan,
    });
    return assignCard;
  }

  // get wallet information
  async walletInformation(walletId: string) {
    const walletInfo = await this.walletService.getUserAccountByWalletId(
      walletId,
    );
    if (!walletInfo) throw new AppInputException('Wallet information does not exists.');
    const { organizationId, ...wallet } = walletInfo;
    return wallet;
  }

  // Get customer info (Include account details)
  async getCustomerInfo(customerId: string) {
    const customer = await this.getCustomer(customerId);
    const wallets = await this.customerService.getCustomerWallets(customerId);
    return { ...customer.dataValues, wallets };
  }

  // Get customer info by email address
  async getCustomerByEmail(customerEmail: string) {
    const customer = await this.customerRepository.findOne({
      where: {
        email: customerEmail,
      },
    });
    if (!customer) throw new AppInputException('Customer does not exist.');
    const wallets = await this.customerService.getCustomerWallets(customer.id);
    return { ...customer.dataValues, wallets };
  }

  // Debit customer account
  async debitCustomerAccount(params: DebitCustomerAccountDto) {
    const revstackOrg = await this.getRevstackOrganization(
      params.organizationId,
    );
    const customer = await this.getCustomer(params.customerId);
    const customerWallet =
      await this.customerService.getCustomerWalletByCustomerId(
        revstackOrg.id,
        customer.id,
        params.walletId,
      );

    if (Number(customerWallet.balance) < params.amount)
      throw new AppInputException('Insufficient balance.');

    const orgWallet = await this.revstackWalletRepo.findOne({
      where: {
        revstackOrganizationId: revstackOrg.id,
        type: 'organization',
      },
    });

    if (!orgWallet)
      throw new AppInputException('Could not find organization wallet.');

    const orgWalletInfo = await this.walletService.getUserAccountByWalletId(
      orgWallet.walletId,
    );

    const transfer = await this.walletService.walletToWalletTransfer({
      toAccountNumber: orgWalletInfo.accountNumber,
      fromAccountNumber: customerWallet.accountNumber,
      amount: params.amount,
      clientRef: params.reference ?? '',
    });

    // factor org charges
    let charge = (Number(params.amount) * 0.5) / 100;
    if (charge > 2000) charge = 2000;

    if (process.env.NODE_ENV === 'production') {
      // add charges
      await this.walletService.walletToWalletTransfer({
        toAccountNumber: '1553039140',
        fromAccountNumber: orgWalletInfo.accountNumber,
        amount: charge,
        memo: 'Revstack transfer charge',
      });
    }

    return transfer;
  }

  // Withdraw money from business wallet
  async triggerBusinessWithdrawal(
    organizationId: string,
    params: RevstackBusinessWalletWithdrawalDto,
  ) {
    const revstackOrg = await this.getRevstackOrganization(organizationId);

    const orgWallet = await this.revstackWalletRepo.findOne({
      where: {
        revstackOrganizationId: revstackOrg.id,
        type: 'organization',
      },
    });

    if (!orgWallet)
      throw new AppInputException('Could not find organization wallet.');

    // get org default bank account
    const account = await this.businessAccountRepository.findOne({
      where: {
        organizationId: revstackOrg.id,
        isDefault: true,
      },
    });

    if (!account)
      throw new AppInputException(
        'This revstack organization does not have a default bank account.',
      );

    // validate pin
    const organization = await this.organizationRepository.findByPk(
      revstackOrg.organizationId,
    );

    if (!organization)
      throw new AppInputException('Organization does not exists.');

    const user = await this.userRepository.findByPk(organization.ownerId, {
      attributes: ['pin'],
    });

    const userPin = user?.pin ?? '';

    if (params.pin == '' || params.pin != userPin)
      throw new AppInputException('Invalid PIN!');

    const orgWalletInfo = await this.walletService.getUserAccountByWalletId(
      orgWallet.walletId,
    );

    if (Number(orgWalletInfo.balance) < params.amount)
      throw new AppInputException('Insufficient balance.');

    const transfer = await this.payedService.initiateExternalBankTransfer({
      fromWalletAccountNumber: orgWalletInfo.accountNumber,
      toExternalAccountNumber: account.accountNumber,
      memo: params.remark ?? '',
      accountName: account.accountName,
      ownerId: orgWalletInfo.ownerId,
      amount: params.amount,
      bankName: account.bankName,
      bankCode: account.bankCode,
      clientRef: params.reference ?? '',
    });

    return {
      status: transfer.success,
      reference: params.reference,
      internalRef: transfer.data ? transfer.data.reference : '',
    };
  }

  // List banks
  async listBanks() {
    const banks = await this.gruppService.listBanks();
    return banks;
  }

  // get transactions for a customer
  async getCustomerTransactions(
    params: { queryInput: HttpFullQuery },
    customerId: string,
  ) {
    const customer = await this.getCustomer(customerId);

    const mergedInput = HttpResourceQuery.mergeQueryFilter(params.queryInput, {
      $and: [
        {
          ownerId: customer.userId,
        },
      ],
    });
    const transactions = await this.walletService.listWalletTransactionsNew({
      queryInput: mergedInput,
    });

    return transactions;
  }

  // create business webhook
  async createBusinessWebhook(params: CreatePublicRevstackOrganizationWebhookDto, organizationId: string) {
    const revstackOrg = await this.revstackOrgService.createOrgWebhook({
      callbackUrl: params.callbackUrl,
      organizationId,
      secretKey: params.secretKey
    });

    const successful = revstackOrg.webHookUrl ? true : false;
    return {successful, webhookUrl: revstackOrg.webHookUrl};
  }

  // update business webhook
  async updateBusinessWebhook(params: UpdatePublicRevstackOrganizationWebhookDto, organizationId: string) {
    const revstackOrg = await this.revstackOrgService.updateOrgWebhook({
      callbackUrl: params.callbackUrl,
      organizationId,
    });

    const successful = revstackOrg.webHookUrl ? true : false;
    return {successful, webhookUrl: revstackOrg.webHookUrl};
  }

  async getLocations (organizationId: string, query: HttpFullQuery ) {
    const organization = await this.getRevstackOrganization(organizationId)
    return await this.revstackLocationService.getLocations(organization.id, query);
  }

  // ensure customer exists
  private async getCustomer(customerId: string) {
    const customer = await this.customerService.getCustomerById(customerId);
    if (!customer) throw new AppInputException('Customer does not exist.');
    return customer;
  }

  // ensure organization exists.
  private async getRevstackOrganization(organizationId: string) {
    const revstackOrg = await this.revstackOrgRepo.findOne({
      where: {
        [Op.or]: [
          {
            id: organizationId,
          },
          {
            organizationId,
          },
        ],
      },
    });
    if (!revstackOrg)
      throw new AppInputException('Organization not on Revstack.');
    return revstackOrg;
  }
}
