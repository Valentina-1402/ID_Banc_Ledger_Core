import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';

import {
  IbsFundTransferPayload,
  IbsWalletDetailsDto,
  
} from '../dto/ibs-organization.dto';
import { extname } from 'path';
import { SupabaseFileUploadService } from 'src/core/services/supabase-file-upload.service';
import {
  APP_REPOSITORIES,
  EMPLOYEE_APP_BUCKET_NAME,
  EMPLOYEE_APP_STORAGE_PATH,
} from 'src/core/constants';
import { APP_LABELS } from 'src/core/types/apps';
import { AppInputException } from 'src/core/exceptions';
// import axios from 'axios';
import { IbsOrganizationRepository } from 'src/core/database/repositories/employee/ibs-organization.repo';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { IbsUserService } from '../user/user.service';
import { IBS_USER_TYPE, IBS_BENEFICIARY_ACCOUNT_TYPE, IBS_BENEFICIARY_ACCOUNT_STATUS, IBS_WALLET_TRANSACTION_CATEGORY_STATUS, IBS_PENDING_TRANSACTION_STATUS, IBS_TRANSFER_TYPE } from 'src/core/types/enums';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserService } from '../../../../domain/user/user.service';
import { IbsOrganizationMemberRepository } from 'src/core/database/repositories/employee/ibs-organization-member.repo';
import { IBS_MEMBER_STATUS } from 'src/core/database/models/ibs-organization-members';
import { OtpService } from 'src/domain/notification/otp/otp.service';
import { RoleBasedAccessControlService } from '../rbac/rbac.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { IbsUserRepository } from 'src/core/database/repositories/employee/ibs-user.repo';
import { sequelizeFactory } from 'src/core/database/util';
import { IbsWalletRepository } from 'src/core/database/repositories/employee/ibs-wallet.repo';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { IbsWalletBeneficiaryRepository } from 'src/core/database/repositories/employee/ibs-wallet-beneficiary.repo';
import { IbsWalletTransactionCategoryRepository } from 'src/core/database/repositories/employee/ibs-wallet-transaction-categories.repo';
import { ExternalBankDto, SendMoneyPayloadDto, ibsBusinessWalletDetailsDto } from '../dto/ibs-user.dto';
import * as bcrypt from 'bcryptjs';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { IbsWalletTransactionMemoRepository } from 'src/core/database/repositories/employee/ibs-transaction-memo.repo';


interface MemberData {
  email: string;
  organizationId: string;
  role: string;
  firstName: string;
  lastName: string;
  memberId: string;
}

@Injectable()
export class IbsWalletService {
  private readonly logger = new Logger(IbsWalletService.name);
  constructor(
    private readonly supabaseFileUploadService: SupabaseFileUploadService,
    private readonly userService: UserService,
    private readonly ibsUserService: IbsUserService,
    private readonly walletTxService: WalletTransactionService,
    private readonly orgService: OrganizationService,
    private readonly otpService: OtpService,
    @Inject(APP_REPOSITORIES.IBS_ORGANIZATION)
    private readonly ibsOrganizationRepo: IbsOrganizationRepository,
    @Inject(APP_REPOSITORIES.IBS_MEMBER_ORGANIZATION)
    private readonly ibsOrgMemberRepo: IbsOrganizationMemberRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.IBS_USER)
    private readonly ibsUserRepo: IbsUserRepository,
    @Inject(APP_REPOSITORIES.IBS_WALLET)
    private readonly ibsWalletRepo: IbsWalletRepository,
    @Inject(APP_REPOSITORIES.IBS_WALLET_BENEFICIARY)
    private readonly ibsWalletBeneficiaryRepo: IbsWalletBeneficiaryRepository,
    @Inject(APP_REPOSITORIES.IBS_WALLET_TRANSACTION_CATEGORY)
    private readonly ibsWalletTransactionCategoryRepo: IbsWalletTransactionCategoryRepository,
    @Inject(APP_REPOSITORIES.IBS_TRANSACTION_CATEGORY)
    private readonly ibsTransactionCategoryRepo: IbsWalletTransactionCategoryRepository,
    @Inject(APP_REPOSITORIES.IBS_TRANSACTION_MEMO)
    private readonly ibsTransactionMemoRepo: IbsWalletTransactionMemoRepository,
    private walletService: WalletService,
    private readonly payedService: PayedService,
    private rbacService: RoleBasedAccessControlService
    
  ) {}

  async createOrgWallet(params: any) {

    let response: any;

    const ibsOrg = await this.ibsOrganizationRepo.findOne({
      where: {
        id: params.ibsOrganizationId,
      },
    });

    if (!ibsOrg) {
      throw new AppInputException('Organization is not part of IBS');
    }

    const walletExists = await this.ibsWalletRepo.findOne({
      where: {
        ibsOrganizationId: params.ibsOrganizationId,
        ibsWalletType: params.walletType,
      },
    });

    if (walletExists) {
      throw new AppInputException(
        `Organization already has a ${params.walletType} wallet`,
      );
    }

    const nubanWallet = await this.createWallet({
      ownerId: params.ownerId,
      organizationId: params.coreOrgId,
      tag: `Debby - ${params.accountName} - ${params.walletType}`,
      accountName: `Debby - ${params.accountName}`,
      appId: APP_LABELS.EMPLOYEE_APP,
      currency: 'NGN',
      walletConfig: {
        accountPrefix: '855',
      },
    });

    const ibsWallet = await this.ibsWalletRepo.create({
      ibsOrganizationId: params.ibsOrganizationId,
      ibsWalletType: params.walletType,
      walletId: nubanWallet.walletId,
      walletSnapshot: {
        accountNumber: nubanWallet.nubanAccountNumber,
        internalAccountNumber: nubanWallet.accountNumber,
        accountName: `Debby - ${params.accountName}`,
      }
    });

    return {
      accountNumber: nubanWallet.nubanAccountNumber,
      internalAccountNumber: nubanWallet.accountNumber,
      accountName: `Debby - ${params.accountName}`,
      ibsWalletId: ibsWallet.id,
      coreWalletId: nubanWallet.walletId
    };
  }

  async getWalletDetails(params: {
    ibsWalletId: string
  }): Promise<IbsWalletDetailsDto | undefined> {

    const ibsWallet = await this.ibsWalletRepo.findOne({
      where: {
        id: params.ibsWalletId
      },
    });

    if (!ibsWallet) return;

    const walletId = ibsWallet.walletId;
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    return {
      internalAccountNumber: wallet.accountNumber,
      accountName: wallet.accountName ?? '',
      providerAccountNumber:
        wallet.walletProviders[0]?.providerAccountNumber ?? '',
      providerBankName: wallet.walletProviders[0]?.providerBankName ?? '',
      providerBankCode: wallet.walletProviders[0]?.providerBankCode ?? '',
      IbsWalletId: ibsWallet.id,
      balance: Number(wallet.balance),
      userId: wallet.ownerId,
      walletId: wallet.walletId,
    };
  }

  async getTransactionsByAccountNumber(params: {
    accountNumber: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.walletService.listWalletTransactionsByAccountNumber(params);
  }

  async createNewBeneficiary(params: {
    ibsOrganizationId : string;
    ibsAccountType : IBS_BENEFICIARY_ACCOUNT_TYPE;
    accountNumber : string;
    accountName : string;
    bankName? : string;
    bankCode? : string;
  }){
    // TODO: Verify that nuban account exists (ledger)
    // TODO: Verify internal wallet exists (tag)

    const checkBeneficiaryExists = await this.ibsWalletBeneficiaryRepo.findOne({
      where: {
        ibsOrganizationId : params.ibsOrganizationId,
        ibsAccountType : params.ibsAccountType,
        accountName : params.accountName,
        accountNumber : params.accountNumber,
        status : IBS_BENEFICIARY_ACCOUNT_STATUS.ACTIVE
      },
    });

    if (checkBeneficiaryExists)
      throw new AppInputException('Beneficiary already exists');

    const newWalletBeneficiary = await this.ibsWalletBeneficiaryRepo.create({
      ibsOrganizationId: params.ibsOrganizationId,
      ibsAccountType: params.ibsAccountType,
      accountName: params.accountName,
      accountNumber: params.accountNumber,
      bankName: params.bankName,
      bankCode: params.bankCode,
      status : IBS_BENEFICIARY_ACCOUNT_STATUS.PENDING
    });

    const sendBeneficiaryOTP = await this.sendVerifyNewBeneficiaryOtp(params.ibsOrganizationId);

    if(sendBeneficiaryOTP.success === false)
    {
      return {
        success : false,
        message : sendBeneficiaryOTP.message
      };
    }

    console.log(sendBeneficiaryOTP);

    return {
      success : true,
      otpId : sendBeneficiaryOTP.otpId,
      message : sendBeneficiaryOTP.message,
      walletBeneficiaryId : newWalletBeneficiary.id
    };
  }

  async getOrgBeneficiaries(params: {
    ibsOrganizationId: string;
  }){

    const ibsOrganizationBeneficiary = await this.ibsWalletBeneficiaryRepo.findAll({
      where: {
        ibsOrganizationId : params.ibsOrganizationId,
      },
    });

    if (!ibsOrganizationBeneficiary) {
      throw new AppInputException('Organization has no wallet setup');
    }

    return ibsOrganizationBeneficiary;
  }

  async verifyNewBeneficiaryOtp(
    walletBeneficiaryId : string,
    otpId : string,
    otpCode : string,
    ibsOrganizationId : string
  ) {

    const ibsOrg = await this.ibsOrganizationRepo.findOne({
      where: {
        id: ibsOrganizationId,
      },
    });

    if (!ibsOrg) {
      throw new AppInputException('Organization is not part of IBS');
    }

    const otpServiceResponse = await this.otpService.verifyOtp({
      id: otpId,      
      otpCode,
    });

    if (!otpServiceResponse.verified) throw new AppInputException('Invalid OTP code.');

    await this.ibsWalletBeneficiaryRepo.update(
      {
        status: IBS_BENEFICIARY_ACCOUNT_STATUS.ACTIVE
      },
      {
        where: {
          id : walletBeneficiaryId
        },
      },
    );

    const beneficiary = await this.ibsWalletBeneficiaryRepo.findOne({
      where: {
        id : walletBeneficiaryId
      },
    });

    return beneficiary;
  }

  async sendMoneyFromBusinessWallet(
    params: SendMoneyPayloadDto,
  ){
    if (!params.toExternalAccount && !params.beneficiaryId) {
      throw new AppInputException(
        'one of external account or beneficiary ID is needed',
      );
    }

    const coreUser = await this.userService.findById(params.coreUserId);

    if (!coreUser?.isPinSet) {
      throw new AppInputException('User has no PIN Set');
    }

    const ibsUserWalletPermissions = await this.rbacService.getUserWalletPrivileges(params.ibsUserId);

    if (!ibsUserWalletPermissions) {
      throw new AppInputException('User has no Wallet Permissions Set');
    }

    if (ibsUserWalletPermissions.canInitiateTransaction === false) {
      throw new AppInputException('User cannot initiate transactions');
    }

    let accountDetail: ExternalBankDto;

    if (params.toExternalAccount) {
      accountDetail = params.toExternalAccount;
    } else {
      const extAcct = await this.ibsWalletBeneficiaryRepo.findByPk(
        params.beneficiaryId ?? '',
      );

      if (!extAcct) {
        throw new AppInputException('Invalid account details');
      }


    if(ibsUserWalletPermissions.canApproveTransaction === false) {
      const pendingTransfer = await this.createPendingTransaction(
          {
            ibsWalletId: params.ibsWalletId, 
            initiatorIbsUserId: params.ibsUserId,
            toAccountNumber: extAcct.accountNumber,
            toAccountName: extAcct.accountName,
            bankName: extAcct.bankName,
            bankCode: extAcct.bankCode,
            amount: params.amount,
            transferType: IBS_TRANSFER_TYPE.EXTERNAL
          }
        )

      return pendingTransfer;
    }

      accountDetail = {
        accountNumber: extAcct.accountNumber ?? '',
        accountName: extAcct.accountName ?? '',
        bankName: extAcct.bankName ?? '',
        bankCode: extAcct.bankCode ?? '',
      };
    }

    // verify transaction Pin Here
    const hashedPin = await this.userService.getUserHashedPin({
      userId: params.coreUserId,
      pin: params.transactionPin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const ibsOrganization = await this.ibsOrganizationRepo.findOne({
      where: {
        id: params.ibsOrganizationId,
      }
    });
    if (!ibsOrganization) throw new AppInputException('Organization does not exists on IBS.');

    const coreOrgDetails = await this.orgService.findById(ibsOrganization.organizationId);

    const businessWallet = await this.getBusinessWallet({
      ibsWalletId: params.ibsWalletId,
    });

    if (!businessWallet) {
      throw new AppInputException(
        'Organization does not have a wallet',
      );
    }

    if (businessWallet.balance < params.amount) {
      throw new AppInputException('Insufficient funds in business wallet');
    }

    const payload = {
      amount: params.amount,
      fromWalletAccountNumber: businessWallet.internalAccountNumber,
      toExternalAccountNumber: accountDetail.accountNumber,
      accountName: accountDetail.accountName,
      bankCode: accountDetail.bankCode,
      bankName: accountDetail.bankName,
      organizationId: ibsOrganization.organizationId,
      ownerId: coreOrgDetails?.ownerId
    };

    const response =  await this.payedService.initiateExternalBankTransfer(payload);

    return response;
  }

  async transferFunds(params: IbsFundTransferPayload) {

    const ibsUser = await this.ibsUserService.findIbsUserByCoreUserId(params.coreUserId);

    if (!ibsUser) {
      throw new BadRequestException('User is not on the IBS Platform');
    }

    const ibsUserWalletPermissions = await this.rbacService.getUserWalletPrivileges(ibsUser.id);

    if (!ibsUserWalletPermissions) {
      throw new AppInputException('User has no Wallet Permissions Set');
    }

    if (ibsUserWalletPermissions.canInitiateTransaction === false) {
      throw new AppInputException('User cannot initiate transactions');
    }

    if(ibsUserWalletPermissions.canApproveTransaction === false) {
      const pendingTransfer = await this.createPendingTransaction(
          {
            ibsWalletId: params.ibsWalletId, 
            initiatorIbsUserId: ibsUser.id,
            fromAccountNumber: params.fromAccountNumber,
            toAccountNumber: params.toAccountNumber,
            amount: params.amount,
            transferType: IBS_TRANSFER_TYPE.EXTERNAL
          }
        )

      return pendingTransfer;
    }
    
    // verify transaction Pin Here
    const hashedPin = await this.userService.getUserHashedPin({
      userId: params.coreUserId,
      pin: params.transactionPin,
    });

    if (!hashedPin) throw new AppInputException('user pin not found');

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }
    const tf = await this.walletService.walletToWalletTransfer(params);
    return tf;
  }

  async getIbsOrganizationWallets(params: {
    ibsOrganizationId: string;
  }){

    const ibsOrganizationWallet = await this.ibsWalletRepo.findAll({
      where: {
        ibsOrganizationId : params.ibsOrganizationId,
      },
    });

    if (!ibsOrganizationWallet) {
      throw new AppInputException('Organization has no wallet setup');
    }

    return ibsOrganizationWallet;
  }

  async getIbsOrganizationWalletTransactionCategories(params: {
    ibsOrganizationId: string;
    ibsWalletId: string;
  }){

    const ibsOrganizationWalletTransactionCategory = await this.ibsWalletTransactionCategoryRepo.findAll({
      where: {
        ibsOrganizationId : params.ibsOrganizationId,
        ibsWalletId : params.ibsWalletId,
      },
    });

    if (!ibsOrganizationWalletTransactionCategory) {
      throw new AppInputException('Organization has no wallet transaction categories setup');
    }

    return ibsOrganizationWalletTransactionCategory;
  }

  async createIbsWalletTransactionCategory(params: {
    ibsOrganizationId: string;
    ibsWalletId: string;
    categoryTitle: string;
  }){

    const ibsOrganizationWalletTransactionCategory = await this.ibsWalletTransactionCategoryRepo.findOne({
      where: {
        ibsOrganizationId : params.ibsOrganizationId,
        ibsWalletId : params.ibsWalletId,
        categoryTitle: params.categoryTitle
      },
    });

    if (ibsOrganizationWalletTransactionCategory) {
      throw new AppInputException('ibs wallet transaction category already exists');
    }

    const newWalletTransactionCategory = await this.ibsWalletTransactionCategoryRepo.create({
      ibsOrganizationId: params.ibsOrganizationId,
      ibsWalletId: params.ibsWalletId,
      categoryTitle: params.categoryTitle,
      status : IBS_WALLET_TRANSACTION_CATEGORY_STATUS.ACTIVE
    });


    return newWalletTransactionCategory;
  }

  async updateIbsWalletTransactionCategory(params: {
    ibsOrganizationId: string;
    ibsWalletId: string;
    categoryTitle: string;
    status: string;
    ibsWalletTransactionCategoryId: string;
  }){

    const ibsOrganizationWalletTransactionCategory = await this.ibsWalletTransactionCategoryRepo.findOne({
      where: {
        id :  params.ibsWalletTransactionCategoryId
      },
    });

    if (!ibsOrganizationWalletTransactionCategory) {
      throw new AppInputException('ibs wallet transaction category does not exist');
    }

    await this.ibsWalletTransactionCategoryRepo.update(
      {
        status: params.status,
        categoryTitle: params.categoryTitle
      },
      {
        where: {
          id : params.ibsWalletTransactionCategoryId
        },
      },
    );


    return await this.ibsWalletTransactionCategoryRepo.findOne({
      where: {
        id :  params.ibsWalletTransactionCategoryId
      },
    });
  }

  async addIbsWalletCategoryToTransaction(params: {
    transactionId: string;
    categoryId: string;
  }){

    const transaction = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId,
    );

    if (!transaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    const transactionExists = await this.ibsTransactionCategoryRepo.findOne({
      where: {
        transactionId : params.transactionId
      },
    });

    if (transactionExists) {
      throw new AppInputException('Transaction has already been categorized');
    }

    const transactionCategoryExists = await this.ibsTransactionCategoryRepo.findOne({
      where: {
        transactionId : params.transactionId,
        categoryId : params.categoryId
      },
    });

    if (transactionCategoryExists) {
      throw new AppInputException('Transaction has already been assigned to this category alreadt');
    }

    const newWalletTransactionCategory = await this.ibsTransactionCategoryRepo.create({
      categoryId: params.categoryId,
      transactionId: params.transactionId
    });


    return newWalletTransactionCategory;
  }

  async updateIbsWalletCategoryToTransaction(params: {
    ibsWalletTransactionToCategoryId: string;
    transactionId: string;
    categoryId: string;
  }){

    const transaction = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId,
    );

    if (!transaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    const transactionExists = await this.ibsTransactionCategoryRepo.findOne({
      where: {
        transactionId : params.transactionId
      },
    });

    if (!transactionExists) {
      throw new AppInputException('Transaction has not yet been categorized');
    }

    const transactionCategoryExists = await this.ibsTransactionCategoryRepo.findOne({
      where: {
        transactionId : params.transactionId,
        categoryId : params.categoryId
      },
    });

    if (!transactionCategoryExists) {
      throw new AppInputException('Transaction has already not yet been assigned to this category');
    }

    await this.ibsTransactionCategoryRepo.update(
      {
        categoryId: params.categoryId
      },
      {
        where: {
          id : params.ibsWalletTransactionToCategoryId
        },
      },
    );

    return await this.ibsTransactionCategoryRepo.findOne({
      where: {
        id :  params.ibsWalletTransactionToCategoryId
      },
    });
  }

  async addMemoToIbsWalletTransaction(params: {
    transactionId: string;
    memo: string;
  }){

    const transaction = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId,
    );

    if (!transaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    const transactionMemoExists = await this.ibsTransactionMemoRepo.findOne({
      where: {
        transactionId : params.transactionId
      },
    });

    if (transactionMemoExists) {
      throw new AppInputException('Transaction already has a memo');
    }

    const newWalletTransactionMemo = await this.ibsTransactionMemoRepo.create({
      transactionMemo: params.memo,
      transactionId: params.transactionId
    });

    return newWalletTransactionMemo;
  }

  async updateMemoToIbsWalletTransaction(params: {
    transactionMemoId: string;
    transactionId: string;
    memo: string;
  }){

    const transaction = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId,
    );

    if (!transaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    const transactionMemoExists = await this.ibsTransactionMemoRepo.findOne({
      where: {
        transactionId : params.transactionId
      },
    });

    if (!transactionMemoExists) {
      throw new AppInputException('Transaction does not yet have a memo');
    }

    await this.ibsTransactionMemoRepo.update(
      {
        transactionMemo: params.memo
      },
      {
        where: {
          id : params.transactionMemoId
        },
      },
    );

    return await this.ibsTransactionMemoRepo.findOne({
      where: {
        id :  params.transactionMemoId
      },
    });
  }

  async createPin(userId: string, pin: string) {
    const response = await this.userService.updateUserPin({ userId, pin });

    return response;
  }

  private async uploadFileToSupabase(file: Express.Multer.File) {
    const clientInstance = this.supabaseFileUploadService.getClientInstance();

    const getBucket = await clientInstance.storage.getBucket(
      EMPLOYEE_APP_BUCKET_NAME,
    );
    if (getBucket.data == null) {
      await clientInstance.storage.createBucket(EMPLOYEE_APP_BUCKET_NAME, {
        public: true,
      });
    }
    const fileExtension = extname(file.originalname);
    const response = await this.supabaseFileUploadService.uploadFile({
      bucketName: EMPLOYEE_APP_BUCKET_NAME,
      contentType: file.mimetype,
      fileExtension,
      filePath: file.path,
      storagePath: EMPLOYEE_APP_STORAGE_PATH,
    });
    return { url: response.url };
  }

  private sequelize = sequelizeFactory();

  private async createPendingTransaction(
    params: {
      ibsWalletId: string;
      initiatorIbsUserId: string;
      fromAccountNumber?: string;
      toAccountNumber: string;
      toAccountName?: string;
      bankName?: string;
      bankCode?: string;
      amount: number;
      transferType: string;
    }
    ) {
      const newPendingTransaction = await this.ibsTransactionMemoRepo.create({
        ibsWalletId: params.ibsWalletId,
        initiatorIbsUserId: params.initiatorIbsUserId,
        fromAccountNumber: params.fromAccountNumber ?? '',
        toAccountNumber: params.toAccountNumber,
        toAccountName: params.toAccountName ?? '',
        bankName: params.bankName ?? '',
        bankCode: params.bankCode ?? '',
        amount: params.amount,
        transferType: params.transferType,
        status: IBS_PENDING_TRANSACTION_STATUS.PENDING
      });

      return newPendingTransaction;
  }

  private async createWallet(params: any) {
    let response: any;
    if (process.env.NODE_ENV === 'production') {
      response = await this.walletService.createWalletWithNuban(params);
    } else {
      response = await this.walletService.createWallet(params);
    }

    return {
      accountNumber: response.accountNumber,
      nubanAccountNumber: response?.nubanAccountNumber ?? response.ledgerAccountNumber,
      walletId: response.walletId,
    }
  }

  private async sendVerifyNewBeneficiaryOtp(
    ibsOrganizationId: string
  ) {
      const ibsAdmin = await this.ibsOrgMemberRepo.findOne({
        where: {ibsOrganizationId, role: IBS_USER_TYPE.ADMIN, status: IBS_MEMBER_STATUS.ACTIVE}
      })

      if(ibsAdmin)
      {
        let otp;
        otp = await this.otpService.sendNewMailBeneficiaryOtp({
          emailAddress: ibsAdmin.email,
        });
        
        console.log(otp.otp)

        return {
          success : true,
          otpId : otp.id,
          message : "OTP Sent to Organization Admin"
        }
      }

      return {
        success : false,
        otpId : null,
        message : "Error! Organization has no active member in admin role"
      }
  }
  
  private async getBusinessWallet(params: {
    ibsWalletId: string;
  }): Promise<ibsBusinessWalletDetailsDto | undefined> {

    const businessWallet = await this.ibsWalletRepo.findOne({
      where: {
        id : params.ibsWalletId,
      },
    });

    if (!businessWallet) return;

    const walletId = businessWallet.walletId;
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    return {
      internalAccountNumber: wallet.accountNumber,
      accountName: wallet.accountName ?? '',
      providerAccountNumber:
        wallet.walletProviders[0]?.providerAccountNumber ?? '',
      providerBankName: wallet.walletProviders[0]?.providerBankName ?? '',
      providerBankCode: wallet.walletProviders[0]?.providerBankCode ?? '',
      schoolablePayBusinessWalletId: businessWallet.id,
      balance: Number(wallet.balance),
      userId: wallet.ownerId,
      walletId: wallet.walletId,
    };
  }
}

export interface IbsWalletTransfer {
  coreUserId : string;
  transactionPin: string;
  toAccountNumber: string;
  fromAccountNumber: string;
  amount: number;
  memo?: string;
  ownerId?: string;
  organizationId?: string;
  externalRef?: string;
  clientRef?: string;
  posSettlementTag?: string;
  serviceCharge?: {
    creditAccountNumber: string;
    chargeAmount: number;
  };
}
