/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { SchoolablePayPaymentBeneficiaryRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-payment-beneficiary.repo';
import {
  CreateBusinessWalletResponseDto,
  CreateSchoolBusinessWalletDto,
  ExternalBankDto,
  PaymentBeneficiaryDto,
  SchoolablePayBusinessWalletDetailsDto,
  SendMoneyPayloadDto,
} from '../dto/schoolablepay.wallet.dto';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { SchoolablePaySchoolRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE,
  SCHOOLABLE_PAY_WALLET_TYPE,
  SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS,
} from 'src/core/types/enums/schoolablepay.app.enum';
import { SchoolablePayWalletRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-wallet.repo';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { SchoolablePayStaffRepository } from 'src/core/database/repositories/schoolable-pay/schoolable-pay-staffs.repo';
import SchoolablePayWithdrawalModel from 'src/core/database/models/schoolablepay-withdrawal.model';
import { SchoolablePayWithdrawalRepository } from 'src/core/database/repositories/schoolable-pay/schoolablepay-withdrawal.repo';
import * as bcrypt from 'bcryptjs';
import { UserService } from 'src/domain/user/user.service';
import { SchoolablePayStaffRoles } from '../k12/schoolablepay-k12.service';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { WithdrawalRequestCreatedEvent } from 'src/core/events/schoolablepay-app/WithdrawalRequestCreatedEvent.event';
import { APP_LABELS } from 'src/core/types/apps';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { GruppService } from 'src/domain/wallet/wallet-providers/grupp/grupp.service';

@Injectable()
export class SchoolablePayWalletService {
  constructor(
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_WALLET)
    private readonly schoolablePayWalletRepo: SchoolablePayWalletRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_PAYMENT_BENEFICIARY)
    private readonly schoolablePayBeneficiaryRepo: SchoolablePayPaymentBeneficiaryRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
    private readonly schoolRepo: SchoolablePaySchoolRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_STAFFS)
    private readonly staffRepo: SchoolablePayStaffRepository,
    @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_WITHDRAWAL)
    private readonly schoolablePayWithdrawalRepo: SchoolablePayWithdrawalRepository,
    private readonly walletService: WalletService,
    private readonly payedService: PayedService,
    private readonly userService: UserService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
    private readonly gruppService: GruppService,
  ) {}

  async createBusinessWallet(params: {
    accountName: string;
    organizationId: string;
  }): Promise<CreateBusinessWalletResponseDto> {
    // TODO: check KYC status before creating wallet

    const school = await this.schoolRepo.findOne({
      where: {
        orgId: params.organizationId,
      },
    });

    if (!school) {
      throw new AppInputException('Organization is not part of schoolablepay');
    }

    const walletExists = await this.schoolablePayWalletRepo.findOne({
      where: {
        ownerId: params.organizationId,
        type: SCHOOLABLE_PAY_WALLET_TYPE.BUSINESS_WALLET,
      },
    });

    if (walletExists) {
      throw new AppInputException(
        'Organization already have a business wallet',
      );
    }

    const nubanWallet = await this.createWallet({
      ownerId: school.ownerId,
      organizationId: school.orgId,
      tag: `Schoolablepay - ${params.accountName}`,
      accountName: `Schoolablepay - ${params.accountName}`,
      appId: APP_LABELS.SCHOOLABLEPAY_APP,
      currency: 'NGN',
      walletConfig: {
        accountPrefix: '855',
      },
    });

    const schoolableWallet = await this.schoolablePayWalletRepo.create({
      ownerId: params.organizationId,
      type: SCHOOLABLE_PAY_WALLET_TYPE.BUSINESS_WALLET,
      walletId: nubanWallet.walletId,
    });

    return {
      accountNumber: nubanWallet.nubanAccountNumber,
      internalAccountNumber: nubanWallet.accountNumber,
      accountName: `Schoolablepay - ${params.accountName}`,
      schoolablePayBusinessWalletId: schoolableWallet.id,
    };
  }

  async getBusinessWallet(params: {
    organizationId: string;
  }): Promise<SchoolablePayBusinessWalletDetailsDto | undefined> {
    const businessWallet = await this.schoolablePayWalletRepo.findOne({
      where: {
        ownerId: params.organizationId,
        type: SCHOOLABLE_PAY_WALLET_TYPE.BUSINESS_WALLET,
      },
    });

    if (!businessWallet) throw new AppInputException('Organization does not have business wallet');

    const walletId = businessWallet.walletId;
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    const provider: any = wallet.walletProviders.length > 0 ? wallet.walletProviders[0] : {};

    if (process.env.NODE_ENV === 'development') {
      provider.providerAccountNumber = wallet.accountNumber;
      provider.providerBankName = 'Test Bank';
      provider.providerBankCode = '0000000000';
    }

    const {walletLimit} = await this.walletService.getCardOrWalletTransactionLimit({walletId});

    return {
      internalAccountNumber: wallet.accountNumber,
      accountName: wallet.accountName ?? '',
      providerAccountNumber:
        provider.providerAccountNumber ?? '',
      providerBankName: provider.providerBankName ?? '',
      providerBankCode: provider.providerBankCode ?? '',
      schoolablePayBusinessWalletId: businessWallet.id,
      balance: Number(wallet.balance),
      userId: wallet.ownerId,
      walletId: wallet.walletId,
      walletLimit,
      status: wallet.status,
    };
  }

  async listPaymentBeneficiaries(params: {
    organizationId: string;
  }): Promise<PaymentBeneficiaryDto[]> {
    const beneficiaries = await this.schoolablePayBeneficiaryRepo.findAll({
      where: {
        organizationId: params.organizationId,
      },
    });

    return beneficiaries;
  }

  async listBusinessWalletTransactions(params: {
    organizationId: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    const businessWallet = await this.getBusinessWallet({
      organizationId: params.organizationId,
    });

    if (!businessWallet) {
      throw new AppInputException('Organization does not have business wallet');
    }

    return this.walletService.listWalletTransactionsByAccountNumber({
      query: params.query,
      accountNumber: businessWallet?.internalAccountNumber,
    });
  }

  async sendMoneyFromBusinessWallet(
    params: SendMoneyPayloadDto,
    userId: string,
  ): Promise<void> {
    if (!params.toExternalAccount && !params.beneficiaryId) {
      throw new AppInputException(
        'one of external account or beneficiary ID is needed',
      );
    }

    let accountDetail: ExternalBankDto;

    if (params.toExternalAccount) {
      accountDetail = params.toExternalAccount;
    } else {
      const extAcct = await this.schoolablePayBeneficiaryRepo.findByPk(
        params.beneficiaryId ?? '',
      );

      if (!extAcct) {
        throw new AppInputException('Invalid account details');
      }

      accountDetail = {
        accountNumber: extAcct.accountDetails.externalBank?.accountNumber ?? '',
        accountName: extAcct.accountDetails.externalBank?.accountName ?? '',
        bankName: extAcct.accountDetails.externalBank?.bankName ?? '',
        bankCode: extAcct.accountDetails.externalBank?.bankCode ?? '',
      };
    }

    // verify transaction Pin Here
    const hashedPin = await this.userService.getUserHashedPin({
      userId: userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const organization = await this.organizationRepository.findOne({
      where: {
        id: params.organizationId,
      }
    });
    if (!organization) throw new AppInputException('Organization does not exists.');

    const businessWallet = await this.getBusinessWallet({
      organizationId: params.organizationId,
    });

    if (!businessWallet) {
      throw new AppInputException(
        'Organization does not have a business wallet',
      );
    }

    if (businessWallet.balance < params.amount) {
      throw new AppInputException('Insufficient funds in business wallet');
    }

    const school = await this.schoolRepo.findOne({
      where: {
        orgId: params.organizationId,
      },
    });

    if (!school) {
      throw new AppInputException('Organization is not part of schoolablepay');
    }

    const staff = await this.staffRepo.findOne({
      where: {
        userId: userId,
        schoolId: school.id,
      },
    });

    if (!staff) {
      throw new AppInputException('User is not a valid staff');
    }

    const payload = {
      amount: params.amount,
      fromWalletAccountNumber: businessWallet.internalAccountNumber,
      toExternalAccountNumber: accountDetail.accountNumber,
      accountName: accountDetail.accountName,
      bankCode: accountDetail.bankCode,
      bankName: accountDetail.bankName,
      memo: params.memo ?? 'Send Money',
      organizationId: params.organizationId,
      ownerId: organization.ownerId,
      attachmentUrl: params.attachmentUrl,
    };

    if (
      staff.role === SchoolablePayStaffRoles.OWNER ||
      staff.role === SchoolablePayStaffRoles.ADMIN ||
      staff.fundsTransferRole !==
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE
    ) {
      await this.payedService.initiateExternalBankTransfer(payload);
    } else {
      // store as pending transaction
      const pendingTransaction = await this.schoolablePayWithdrawalRepo.create({
        amount: params.amount,
        walletId: businessWallet.walletId,
        schoolId: school.id,
        approvalStatus:
          SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS.WAITING_FOR_APPROVAL,
        attachmentUrl: params.attachmentUrl,
        initiator: staff.id,
        memo: params.memo,
        metaData: {
          payload,
          accountDetail,
        },
      });

      // Emit event here
      const staffs = await this.staffRepo.findAll({
        where: {
          schoolId: school.id,
          fundsTransferRole:
            SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE,
        },
      });

      for (const st of staffs) {
        const evt = new WithdrawalRequestCreatedEvent({
          schoolName: school.schoolName,
          firstName: st.firstName,
          LastName: st.surName,
          emailAddress: st.email,
          phoneNumber: st.phoneNumber,
          amount: params.amount,
          metaData: accountDetail,
          narration: params.memo ?? 'Send money request',
          pendingTransactionId: pendingTransaction.id,
        });
        await this.svixEventBusServcie.publish(evt);
      }
    }

    if (params.saveBeneficiary && !params.beneficiaryId) {
      await this.schoolablePayBeneficiaryRepo.create({
        beneficiaryAlias: accountDetail.accountName,
        organizationId: params.organizationId,
        accountDetails: {
          externalBank: accountDetail,
        },
      });
    }
  }

  async changeFundsTransferRole(params: {
    userId: string;
    schoolId: string;
    role: SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE;
    employeeUserId?: string;
  }): Promise<void> {
    const staff = await this.staffRepo.findOne({
      where: {
        userId: params.userId,
        schoolId: params.schoolId,
      },
    });

    if (!staff) {
      throw new AppInputException('User is not a valid staff');
    }

    if (
      staff.role !== SchoolablePayStaffRoles.OWNER &&
      staff.role !== SchoolablePayStaffRoles.ADMIN
    ) {
      throw new AppInputException(
        'Only owners and admins can change funds transfer role',
      );
    }

    if(params.employeeUserId) {
      const staffEmployee = await this.staffRepo.findOne({
        where: { 
          userId: params.employeeUserId,
          schoolId: params.schoolId,
        },
      });
  
      if (!staffEmployee) {
        throw new AppInputException('User is not a valid staff');
      }

      staffEmployee.fundsTransferRole = params.role;
      await staffEmployee.save();
    } else {
      staff.fundsTransferRole = params.role;
      await staff.save();
    }

    
  }

  async listSendMoneyApprovalRecords(params: {
    query: PaginationQueryDto;
    schoolId: string;
    userId: string;
  }): Promise<PaginatedResponseWithJoins<SchoolablePayWithdrawalModel>> {
    const filter: any = {
      schoolId: params.schoolId,
    };
    const queryIn = HttpResourceQuery.extractQuery(params.query);

    const staff = await this.staffRepo.findOne({
      where: {
        userId: params.userId,
        schoolId: params.schoolId,
      },
    });

    if (!staff) {
      throw new AppInputException('User is not a valid staff');
    }

    if (
      staff.role !== SchoolablePayStaffRoles.OWNER &&
      staff.role !== SchoolablePayStaffRoles.ADMIN
    ) {
      filter.initiator = staff.id;
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryIn, {
      $and: [
        {
          ...filter,
        }
      ]
    });
    const queryInput = mergedInput;

    if (queryInput.filterWithJoin) {
      return await this.schoolablePayWithdrawalRepo
        .query({
          filter: queryInput.filterWithJoin.filter,
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .join(queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.schoolablePayWithdrawalRepo
        .query({
          filter: queryInput.filter,
          pageNumber: queryInput.pageNumber,
          pageSize: queryInput.pageSize,
          order: queryInput.order,
        })
        .execute();
    }
  }

  async approvePendingWithdrawal(params: {
    withdrawalId: string;
    userId: string;
    schoolId: string;
    transactionPin: string;
  }): Promise<void> {
    const staff = await this.staffRepo.findOne({
      where: {
        userId: params.userId,
        schoolId: params.schoolId,
      },
    });

    if (!staff) {
      throw new AppInputException('User is not a valid staff');
    }

    if (
      staff.fundsTransferRole !==
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE &&
      staff.role !== SchoolablePayStaffRoles.ADMIN &&
      staff.role !== SchoolablePayStaffRoles.OWNER
    ) {
      throw new AppInputException(
        'Only owners and owners, admins and approvers can approve withdrawals',
      );
    }

    const pendingWithdrawal = await this.schoolablePayWithdrawalRepo.findByPk(
      params.withdrawalId,
    );

    if (!pendingWithdrawal) {
      throw new AppInputException('Invalid Pending transaction Id');
    }

    if (
      pendingWithdrawal.approvalStatus !==
      SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS.WAITING_FOR_APPROVAL
    ) {
      throw new AppInputException(
        'Transaction must be in the waiting approval state',
      );
    }

    if (!pendingWithdrawal.metaData || !pendingWithdrawal.metaData.payload) {
      throw new AppInputException('Invalid Meta data info');
    }

    // Verify transaction pin
    const hashedPin = await this.userService.getUserHashedPin({
      userId: params.userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    pendingWithdrawal.approvalStatus =
      SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS.APPROVED;
    pendingWithdrawal.approver = staff.id;

    const resp = await this.payedService.initiateExternalBankTransfer(
      pendingWithdrawal.metaData.payload,
    );

    if (resp.internalTransactionId) {
      pendingWithdrawal.walletTxId = resp.internalTransactionId;
    }

    await pendingWithdrawal.save();
  }

  async rejectPendingWithdrawal(params: {
    withdrawalId: string;
    userId: string;
    schoolId: string;
    transactionPin: string;
  }): Promise<void> {
    const staff = await this.staffRepo.findOne({
      where: {
        userId: params.userId,
        schoolId: params.schoolId,
      },
    });

    if (!staff) {
      throw new AppInputException('User is not a valid staff');
    }

    if (
      staff.fundsTransferRole !==
        SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE.APPROVER_FUNDS_TRANSFER_ROLE &&
      staff.role !== SchoolablePayStaffRoles.ADMIN &&
      staff.role !== SchoolablePayStaffRoles.OWNER
    ) {
      throw new AppInputException(
        'Only owners and owners, admins and approvers can reject withdrawals',
      );
    }

    const pendingWithdrawal = await this.schoolablePayWithdrawalRepo.findByPk(
      params.withdrawalId,
    );

    if (!pendingWithdrawal) {
      throw new AppInputException('Invalid Pending transaction Id');
    }

    if (
      pendingWithdrawal.approvalStatus !==
      SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS.WAITING_FOR_APPROVAL
    ) {
      throw new AppInputException(
        'Transaction must be in the waiting approval state',
      );
    }

    if (!pendingWithdrawal.metaData || !pendingWithdrawal.metaData.payload) {
      throw new AppInputException('Invalid Meta data info');
    }

    // Verify transaction pin
    const hashedPin = await this.userService.getUserHashedPin({
      userId: params.userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    pendingWithdrawal.approvalStatus =
      SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS.REJECTED;
    pendingWithdrawal.approver = staff.id;

    await pendingWithdrawal.save();
  }

  async createBusinessWalletForSchool(params: CreateSchoolBusinessWalletDto, schoolId: string) {
    const school = await this.schoolRepo.findOne({
      where: {
        id: schoolId,
      },
    });

    if (!school) {
      throw new AppInputException('School does not exist');
    }

    return await this.createBusinessWallet({
      organizationId: school.orgId,
      accountName: params.accountName,
    });
  }

  async listBanks() {
    const banks = await this.gruppService.listBanks();
    return banks;
  }

  private async createWallet(params: any) {
    return await this.walletService.createNubanOrInternalWalletOnDev(params);
  }
}
