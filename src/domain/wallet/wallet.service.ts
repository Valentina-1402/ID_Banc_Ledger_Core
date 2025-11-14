/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from "@nestjs/common";
import { LedgerService } from "../ledger/ledger.service";
import { customAlphabet } from "nanoid";
import WalletModel from "../../core/database/models/wallet.model";
import {
  JournalType,
  PaymentMethod,
  TRANSACTION_CHARGE_TYPE,
  USER_TYPE,
  WalletProvider,
  WalletStatus,
  WalletTransactionStatus,
  WalletTransactionType,
} from "../../core/types/enums";
import { AppException, AppInputException } from "../../core/exceptions";
import WalletProviderLinkModel from "../../core/database/models/wallet-provider-links.model";
import UserModel from "../../core/database/models/user.model";
import { IGetQueries, PaginationService } from "../../core/utils/pagination";
import {
  IWallet,
  IWalletProvider,
  LegderTransactionRepresentation,
  PoolWalletType,
  WalletTransactionRepresentation,
} from "../../core/types/models/wallet.representation";
import { WalletTransactionService } from "./wallet-transaction/wallet-transaction.service";
import { OrganizationService } from "../organization/organization.service";
import { OrganizationMemberService } from "../organization/members/organization-members.service";
import { OnEvent } from "@nestjs/event-emitter";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { LedgerAccountStatusInfo } from "../ledger/interfaces";
import { Model, Transaction } from "sequelize";
import PoolWalletModel from "src/core/database/models/pool-wallet.model";
import { WalletRepository } from "src/core/database/repositories/wallet.repo";
import { APP_REPOSITORIES } from "src/core/constants";
import { TransactionLimitService } from "../transaction-limit/transaction-limit.service";
import { WalletActivityReportService } from "./wallet-activity-report/wallet-activity-report.service";
import { PayedService } from "./wallet-providers/payed/payed.service";
import { Client } from "pg";
import { TransactionByWalletDto, TransactionLimitResponse } from "./dto/wallet.dto";
import { PaginatedResponseWithJoins } from "src/core/types/types";
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from "src/core/utils/paginator/query-dto";
import { TransactionChargeRepository } from "src/core/database/repositories/transaction-charge.repo";
import { VirtualWalletBalanceRepository } from "src/core/database/repositories/virtual-wallet-balance.repo";
import { WalletOverdraftService } from "./wallet-overdraft/wallet-overdraft.service";
import { SterlingService } from "./wallet-providers/sterling/sterling.service";
import { TransactionLimitInterval, TransactionLimitType } from "src/core/types/enums/transaction-limit.enum";
import { TransactionLimitRepository } from "src/core/database/repositories/transaction-limit.repo";
import { NfcCardsRepository } from "src/core/database/repositories/nfc-cards.repo";
import { KycProfileService } from "./wallet-kyc/kyc-profile/kyc-profile.service";
import { WalletProfileRepository } from "src/core/database/repositories/wallet-profile.repo";

@Injectable()
export class WalletService {
  private pgClient5: Client | undefined;

  constructor(
    readonly ledgerService: LedgerService,
    readonly walletTxService: WalletTransactionService,
    readonly organizationService: OrganizationService,
    readonly organizationMembershipService: OrganizationMemberService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly walletPaginationService: PaginationService<WalletModel>,
    private readonly walletOverdraftService: WalletOverdraftService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @InjectQueue("payed-queue") private readonly payedQueue: Queue,
    private readonly walletActivityReport: WalletActivityReportService,
    @Inject(forwardRef(() => PayedService))
    private readonly payedService: PayedService,
    @Inject(forwardRef(() => SterlingService))
    private readonly sterlingService: SterlingService,
    private kycProfileService: KycProfileService,
    @Inject(APP_REPOSITORIES.TRANSACTION_CHARGE)
    private readonly tranansactionChargeRepo: TransactionChargeRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE)
    private readonly virtualWalletBalanceRepo: VirtualWalletBalanceRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION_LIMIT)
    private readonly transactionLimitRepo: TransactionLimitRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.WALLET_PROFILE)
    private readonly walletProfileRepo: WalletProfileRepository,
  ) {}

  async createWallet(
    params: {
      ownerId: string;
      accountName: string;
      currency: string;
      organizationId?: string;
      tag?: string;
      appId?: string;
      walletProfileId?: string;
      kycId?: string;
      // forProfile?: boolean;
      walletConfig?: {
        accountPrefix?: string;
        numberOfLedgerAccounts?: number;
      };
      overdraft?: {
        activateOverdraft: boolean;
      };
    },
    isOrganizationBaseWallet = false
  ): Promise<{
    accountNumber: string;
    ledgerAccountNumber: string;
    walletId: string;
  }> {
    // if(!params.kycId && !params.walletProfileId) {
    //   throw new AppInputException('Wallet Profile or KYC is required for creating a wallet')
    // }

    const accountNumber = await this.generateAccountNumber({
      prefix: params.walletConfig?.accountPrefix,
    });
    const ledgerAccounts = await this.ledgerService.createLedgerAccounts({
      ownerId: params.ownerId,
      numberOfLedgerAccounts: params.walletConfig?.numberOfLedgerAccounts,
    });

    if (!isOrganizationBaseWallet && params.organizationId) {
      const organizationExists = await this.organizationService.findById(
        params.organizationId
      );

      if (!organizationExists) {
        throw new AppInputException("Invalid Organization");
      }
    }

    if(params.walletProfileId) {
      await this.kycProfileService.validateOrganizationWalletProfile({
        walletProfileId: params.walletProfileId
      })
    }

    const wallet = await this.walletRepo.create({
      accountNumber,
      ownerId: params.ownerId,
      ledgerAccountNumber: ledgerAccounts.A1,
      status: WalletStatus.ACTIVE,
      accountName: params.accountName,
      currency: params.currency,
      organizationId: params.organizationId,
      tag: params.tag,
      appId: params.appId,
      profileId: params.walletProfileId,
      kycId: params.kycId,
    });

    await this.virtualWalletBalanceRepo.create({
      walletId: wallet.id,
      accountNumber,
      ownerId: params.ownerId,
      ledgerAccountNumber: ledgerAccounts.A1,
      organizationId: params.organizationId,
      appId: params.appId,
      balance: 0,
    });

    if (params.overdraft && params.overdraft.activateOverdraft) {
      await this.walletOverdraftService.activateOverdraft({
        walletId: wallet.id,
      });
    }

    // record wallet activity
    this.walletActivityReport.emitPeripheralEvent({
      name: "wallet_created",
      internalAccountId: accountNumber,
      accountName: params.accountName,
      description: `Wallet ${accountNumber} created`,
      organizationId: params.organizationId ?? wallet.ownerId,
    });

    return {
      accountNumber,
      ledgerAccountNumber: ledgerAccounts.A1,
      walletId: wallet.dataValues.id,
    };
  }

  async createWalletWithNuban(
    params: {
      ownerId: string;
      accountName: string;
      currency: string;
      kyc?: {
        bvn?: string;
        nin?: string;
        firstName: string;
        lastName: string;
      },
      walletProfileId?: string;
      organizationId?: string;
      tag?: string;
      appId?: string;
      walletConfig?: {
        accountPrefix?: string;
        generateExtraLedgerAccounts?: boolean;
      };
      overdraft?: {
        activateOverdraft: boolean;
      };
    },
    isOrganizationBaseWallet = false
  ): Promise<{
    accountNumber: string;
    nubanAccountNumber: string;
    walletId: string;
  }> {
    if(params.kyc && params.walletProfileId) {
      throw new AppInputException('Supply only of KYC data or wallet profile')
    }

    let kycId: string | undefined = undefined;
    let walletProfileId: string | undefined = undefined;

    if(params.walletProfileId) {
      walletProfileId = params.walletProfileId;
    } else {
      const kycExists = await this.kycProfileService.getUserKycProfileByUserId(params.ownerId)
      if(kycExists) {
        kycId = kycExists.id;
      } else if(params.kyc) {
        if(!params.kyc.bvn && !params.kyc.nin) {
          throw new AppInputException('BVN or NIN is required for creating Nuban wallet')
        }
  
        // todo: create kyc here
        kycId = await this.kycProfileService.createUserKycInfo({
          firstName: params.kyc.firstName,
          lastName: params.kyc.lastName,
          userId: params.ownerId,
          idNumber: params.kyc.bvn ?? params.kyc.nin ?? '',
          idType: params.kyc.bvn ? 'BVN' : 'NIN'
        });
      } else {
        // TODO: remove comment
        // throw new AppInputException('KYC data or wallet profile is required for creating Nuban wallet')


        // if(!params.kyc && !params.walletProfileId) {
        //   throw new AppInputException('KYC data or wallet profile is required for creating Nuban wallet')
        // }
      }
    }

    const wallet = await this.createWallet({
      ...params,
      walletProfileId,
      kycId,
    }, isOrganizationBaseWallet);

    const walletProviderType =
      process.env.DEFAULT_NUBAN_WALLET_PROVIDER ?? "payed";
    if (walletProviderType === "payed") {
      const provider = await this.payedService.linkVirtualAccountSync({
        accountNumber: wallet.accountNumber,
        accountName: params.accountName,
      });

      return {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: provider.account_number,
        walletId: wallet.walletId,
      };
    } else {
      const provider = await this.sterlingService.linkWalletProvider({
        accountNumber: wallet.accountNumber,
        accountName: params.accountName,
      });

      return {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: provider.providerAccountNumber,
        walletId: wallet.walletId,
      };
    }
  }

  async createPosWallet(params: {
    accountName: string;
    posTerminalId: string;
    // withNuban: boolean;
    kyc?: {
      bvn?: string;
      nin?: string;
      firstName: string;
      lastName: string;
    },
    walletProfileId?: string;
  }): Promise<{
    accountNumber: string;
    nubanAccountNumber: string;
    walletId: string;
  }> {
    const existingWallet = await this.getUserAccountByTag(params.posTerminalId);

    if (existingWallet) {
      throw new AppInputException("POS terminal already have wallet!!!");
    }

    const internalWallet = await this.getUserAccountByTag(
      "schoolable_internal"
    );

    if (!internalWallet) {
      throw new AppInputException(
        "Failed to create wallet, schoolable internal wallet not found!!!"
      );
    }

    const w = await this.createWallet({
      ownerId: internalWallet.ownerId,
      organizationId: internalWallet.organizationId,
      currency: "NGN",
      accountName: params.accountName,
      tag: params.posTerminalId,
      walletProfileId: params.walletProfileId,
    });

    return {
      accountNumber: w.accountNumber,
      nubanAccountNumber: "",
      walletId: w.walletId,
    };
  }

  async createMigratedWallet(params: {
    id: string;
    ownerId: string;
    accountNumber: string;
    accountName: string;
    tag: string;
    organizationId: string;
  }): Promise<{
    accountNumber: string;
    ledgerAccountNumber: string;
    walletId: string;
  }> {
    const walletExisted = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (walletExisted) {
      throw new AppInputException("Wallet already exists");
    }

    const ledgerAccounts = await this.ledgerService.createLedgerAccounts({
      ownerId: params.ownerId,
    });

    const wallet = await this.walletRepo.create({
      id: params.id,
      accountNumber: params.accountNumber,
      ownerId: params.ownerId,
      ledgerAccountNumber: ledgerAccounts.A1,
      status: WalletStatus.ACTIVE,
      accountName: params.accountName,
      currency: "NGN",
      organizationId: params.organizationId,
      tag: params.tag,
    });

    return {
      accountNumber: params.accountNumber,
      ledgerAccountNumber: ledgerAccounts.A1,
      walletId: wallet.dataValues.id,
    };
  }

  async createWalletWithExistingNumber(
    params: {
      ownerId: string;
      accountName: string;
      currency: string;
      organizationId: string;
      accountNumber: string;
    },
    dbTransanction: Transaction
  ): Promise<{
    accountNumber: string;
    ledgerAccountNumber: string;
    walletId: string;
  }> {
    const ledgerAccounts = await this.ledgerService.createLedgerAccounts({
      ownerId: params.ownerId,
    });

    const wallet = await this.walletRepo.create(
      {
        accountNumber: params.accountNumber,
        ownerId: params.ownerId,
        ledgerAccountNumber: ledgerAccounts.A1,
        status: WalletStatus.ACTIVE,
        accountName: params.accountName,
        currency: params.currency,
        organizationId: params.organizationId,
      },
      {
        transaction: dbTransanction,
      }
    );

    return {
      accountNumber: params.accountNumber,
      ledgerAccountNumber: ledgerAccounts.A1,
      walletId: wallet.dataValues.id,
    };
  }

  async listUserAccounts(userId: string): Promise<IWallet[]> {
    const wallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
      },
    });

    const walletList: IWallet[] = [];

    for (const wallet of wallets) {
      walletList.push(await this.walletModelToInterface(wallet));
    }

    return walletList;
  }

  async listOrganizationUserAccounts(
    userId: string,
    organizationId: string
  ): Promise<IWallet[]> {
    const wallets = await this.walletRepo.findAll({
      where: {
        ownerId: userId,
        organizationId,
      },
    });

    const walletList: IWallet[] = [];

    for (const wallet of wallets) {
      walletList.push(await this.walletModelToInterface(wallet));
    }

    return walletList;
  }

  async getUserAccount(accountNumber: string): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Wallet does not exist with this account");
    }

    return this.walletModelToInterface(wallet);
  }

  async getUserAccountById(walletId: string): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        id: walletId,
      },
    });

    if (!wallet) {
      throw new AppInputException("");
    }

    return this.walletModelToInterface(wallet);
  }

  async getUserAccountByProvider(
    providerAccountNumber: string
  ): Promise<IWallet> {
    const providerAccount = await WalletProviderLinkModel.findOne({
      where: {
        providerAccountNumber,
      },
    });

    if (!providerAccount) {
      throw new AppInputException("Invalid Provider Account Number");
    }

    return this.getUserAccount(providerAccount.dataValues.accountNumber);
  }

  async getAdminAccountByProvider(params: {
    adminUserId: string;
    provider: WalletProvider;
    organizationId: string;
  }): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        ownerId: params.adminUserId,
        organizationId: params.organizationId,
      },
    });

    if (!wallet) {
      throw new AppInputException("Unable to retrieve admin account");
    }

    const providerAccount = await WalletProviderLinkModel.findOne({
      where: {
        provider: params.provider,
        accountNumber: wallet?.dataValues.accountNumber,
      },
    });

    if (!providerAccount) {
      throw new AppInputException("Invalid Admin Provider Account");
    }

    return this.getUserAccount(providerAccount.dataValues.accountNumber);
  }

  async getUserAccountByWalletId(walletId: string): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        id: walletId,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet ID");
    }
    return await this.walletModelToInterface(wallet);
  }

  async getUserAccountWithoutBalance(walletId: string): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        id: walletId,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet ID");
    }

    return this.walletModelToInterface(wallet, false);
  }

  async getUserAccountByTag(walletTag: string): Promise<IWallet | undefined> {
    const wallet = await this.walletRepo.findOne({
      where: {
        tag: walletTag,
      },
    });

    if (wallet) {
      return this.walletModelToInterface(wallet);
    }
  }

  async linkProviderToAccount(params: {
    accountNumber: string;
    providerAccountNumber: string;
    providerAccountName?: string;
    providerBankName?: string;
    providerBankCode?: string;
    metaData?: any;
    provider: WalletProvider;
  }): Promise<{
    accountLinkId: string;
  }> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Account Number!!!");
    }

    const existingProviderAccount = await WalletProviderLinkModel.findOne({
      where: {
        accountNumber: params.accountNumber,
        providerAccountNumber: params.providerAccountNumber,
      },
    });

    if (existingProviderAccount) {
      throw new AppInputException("Account Number already linked to provider");
    }

    const accountLink = await WalletProviderLinkModel.create({
      accountNumber: params.accountNumber,
      providerAccountNumber: params.providerAccountNumber,
      providerAccountName: params.providerAccountName,
      providerBankName: params.providerBankName,
      providerBankCode: params.providerBankCode,
      providerMetaData: params.metaData,
      provider: params.provider,
    });

    return {
      accountLinkId: accountLink.dataValues.id,
    };
  }

  async linkExistingProvider(params: {
    accountNumber: string;
    providerAccountNumber: string;
    providerAccountName?: string;
    providerBankName?: string;
    providerBankCode?: string;
    metaData?: any;
    provider: WalletProvider;
    organizationId: string;
  }): Promise<{
    accountLinkId: string;
  }> {
    // const email = `schoolable-user${params.accountNumber}@schoolable.co`;
    // console.log('migrating:', email);
    // const user = await UserModel.create({
    //   emailAddress: email,
    //   password: 'password',
    //   firstName: 'Schoolable',
    //   lastName: 'User',
    // });

    // const userId = 'TODO: FIND CORRESPONDING USER ID';

    // await this.createWalletWithExistingNumber(
    //   {
    //     accountName: params.providerAccountName ?? '',
    //     accountNumber: params.accountNumber,
    //     ownerId: userId,
    //     currency: 'NGN',
    //     organizationId: params.organizationId,
    //   },
    //   dbTransaction,
    // );

    const existingProviderAccount = await WalletProviderLinkModel.findOne({
      where: {
        accountNumber: params.accountNumber,
        providerAccountNumber: params.providerAccountNumber,
      },
    });

    if (existingProviderAccount) {
      throw new AppInputException("Account Number already linked to provider");
    }

    const accountLink = await WalletProviderLinkModel.create({
      accountNumber: params.accountNumber,
      providerAccountNumber: params.providerAccountNumber,
      providerAccountName: params.providerAccountName,
      providerBankName: params.providerBankName,
      providerBankCode: params.providerBankCode,
      providerMetaData: params.metaData,
      provider: params.provider,
    });

    return {
      accountLinkId: accountLink.dataValues.id,
    };
  }

  async listAccountProviders(params: {
    accountNumber: string;
  }): Promise<IWalletProvider[]> {
    const providers = await WalletProviderLinkModel.findAll({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    return providers.map((p) => {
      return {
        providerAccountNumber: p.dataValues.providerAccountNumber,
        provider: p.dataValues.provider,
        providerAccountName: p.dataValues.providerAccountName,
        providerBankCode: p.dataValues.providerBankCode,
        providerBankName: p.dataValues.providerBankName,
        createdAt: new Date(Number(p.dataValues.createdAt)).toISOString(),
      };
    });
  }

  async setAccountStatus(params: {
    accountNumber: string;
    status: WalletStatus;
  }): Promise<void> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Account Number!!!");
    }

    wallet.set("status", params.status);

    await wallet.save();

    // record wallet activity
    let eventName = "wallet_blocked";
    let description = "Account Blocked";

    if (params.status === WalletStatus.ACTIVE) {
      eventName = "wallet_unblocked";
      description = "Account Unblocked";
    }

    this.walletActivityReport.emitPeripheralEvent({
      name: eventName,
      internalAccountId: wallet.accountNumber,
      accountName: wallet.accountName,
      description: description,
      organizationId: wallet.organizationId ?? wallet.ownerId,
    });
  }

  async setPndOnAccount(params: {
    accountNumber: string;
    pnd: boolean;
  }): Promise<void> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Account Number!!!");
    }

    wallet.set("pndEnabled", params.pnd);

    await wallet.save();

    // record wallet activity
    let eventName = "wallet_pnd_enabled";
    let description = `No debit enabled`;

    if (params.pnd) {
      eventName = "wallet_pnd_disabled";
      description = `Debit Enabled`;
    }

    this.walletActivityReport.emitPeripheralEvent({
      name: eventName,
      internalAccountId: wallet.accountNumber,
      accountName: wallet.accountName,
      description: description,
      organizationId: wallet.organizationId ?? wallet.ownerId,
    });
  }

  async fundWallet(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    externalRef?: string;
    sourceAccountDetails?: any;
    transactionId?: string;
    shortTxRef?: string;
  }): Promise<boolean> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet");
    }

    // if (wallet.dataValues.status === WalletStatus.BLOCKED) {
    //   throw new AppInputException('Account Blocked');
    // }

    // let isSuccess = false;

    try {
      const resp = await this.ledgerService.queuedFundAccount({
        accountNumber: wallet.dataValues.ledgerAccountNumber,
        amount: params.amount,
        memo: params.memo ?? `Account fund with ${params.amount}`,
      });

      // isSuccess = true;

      // record wallet activity
      this.walletActivityReport.emitBankToWalletEvent({
        toAccount: {
          internalAccountId: params.accountNumber,
          name: wallet.accountName,
          balance: resp.balance,
          organizationId: wallet.organizationId ?? wallet.ownerId,
          ownerId: wallet.ownerId,
          walletId: wallet.id,
        },
        fromAccount: params.sourceAccountDetails,
        amount: params.amount,
        narration: params.memo ?? `Account fund with ${params.amount}`,
        transactionId: params.transactionId ?? "",
        reference: params.shortTxRef ?? "",
      });
    } catch (e) {
      console.log(e);
      return false;
    }

    return true;
  }

  async fundWalletWithPool(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    externalRef?: string;
  }): Promise<boolean> {
    const wProviders = await this.listAccountProviders({
      accountNumber: params.accountNumber,
    });
    const userAccount = await this.getUserAccount(params.accountNumber);
    const adminFunded = await this.fundAdminPoolWallet({
      providerAccountNumber: wProviders[0].providerAccountNumber,
      amount: params.amount,
      memo: params.memo,
      userAccount,
    });

    if (!adminFunded) {
      throw new AppInputException("Error while funding Wallet");
    }

    const success = await this.fundWallet({
      accountNumber: userAccount.accountNumber,
      amount: params.amount,
      memo: params.memo,
    });

    return success;
  }

  async walletToWalletTransfer(params: {
    toAccountNumber: string;
    fromAccountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
    externalRef?: string;
    clientRef?: string;
    posSettlementTag?: string;
    lienReference?: string;
    paymentMethod?: PaymentMethod;
    serviceCharge?: {
      creditAccountNumber: string;
      chargeAmount: number;
    };
  }): Promise<{
    successful: boolean;
    txId: string;
    txRef: string;
  }> {
    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount,
      walletId: params.fromAccountNumber,
      memo: params.memo,
    });

    if (limit.wallet) {
      throw new AppInputException("Transaction Limit Exceeded!!!");
    }

    if (params.serviceCharge) {
      const charge = await this.walletTransfer({
        toAccountNumber: params.serviceCharge.creditAccountNumber,
        fromAccountNumber: params.fromAccountNumber,
        amount: params.serviceCharge.chargeAmount,
        memo: "Service Charge",
      });

      if (charge.successful) {
        const mainTx = await this.walletTransfer({
          ...params,
          chargeTxId: charge.txId,
        });

        return mainTx;
      }

      return {
        successful: false,
        txId: "",
        txRef: "",
      };
    } else {
      return this.walletTransfer(params);
    }
  }

  async serviceChargeTransfer(params: {
    fromAccountNumber: string;
    txAmount?: number;
    memo?: string;
    serviceChargeName: string;
    clientRef: string;
    lienReference?: string;
  }): Promise<{
    successful: boolean;
    txId: string;
    txRef: string;
  }> {
    const chargeModel = await this.tranansactionChargeRepo.findOne({
      where: {
        name: params.serviceChargeName,
      },
    });

    if (!chargeModel) {
      throw new AppInputException("Invalid service charge data");
    }

    let chargeAmount = 0;

    if (chargeModel.type === TRANSACTION_CHARGE_TYPE.PERCENTAGE_CHARGE) {
      if (chargeModel.amount > 100) {
        throw new AppInputException(
          "Service charge percentage must be within 100%"
        );
      }

      if (!params.txAmount) {
        throw new AppInputException(
          "Transaction amount required for service percentage service charge"
        );
      }

      chargeAmount = (chargeModel.amount * params.txAmount) / 100;
    } else {
      chargeAmount = chargeModel.amount;
    }

    const schoolableChargeWallet = await this.getUserAccountByTag(
      "schoolable_service_charge"
    );

    if (!schoolableChargeWallet) {
      throw new AppInputException("schoolable service charge wallet not found");
    }

    const charge = await this.walletTransfer({
      toAccountNumber: schoolableChargeWallet.accountNumber,
      fromAccountNumber: params.fromAccountNumber,
      amount: chargeAmount,
      memo: params.memo ?? "Service Charge",
      clientRef: params.clientRef,
      lienReference: params.lienReference,
    });

    return charge;
  }

  async getServiceChargeAmount(params: {
    txAmount: number;
    serviceChargeName: string;
  }): Promise<number> {
    const chargeModel = await this.tranansactionChargeRepo.findOne({
      where: {
        name: params.serviceChargeName,
      },
    });

    if (!chargeModel) {
      throw new AppInputException("Invalid service charge data");
    }

    let chargeAmount = 0;

    if (chargeModel.type === TRANSACTION_CHARGE_TYPE.PERCENTAGE_CHARGE) {
      if (chargeModel.amount > 100) {
        throw new AppInputException(
          "Service charge percentage must be within 100%"
        );
      }

      chargeAmount = (chargeModel.amount * params.txAmount) / 100;
    } else {
      chargeAmount = chargeModel.amount;
    }

    return chargeAmount;
  }

  async fundWithdrawal(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    metaData?: {
      bankDetails: {
        bankName: string;
        bankCode: string;
        accountNumber: string;
        accountName: string;
      };
      transactionId: string;
      reference: string;
    };
  }): Promise<boolean> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet");
    }

    if (wallet.dataValues.status === WalletStatus.BLOCKED) {
      throw new AppInputException("Account Blocked");
    }

    if (wallet.dataValues.pndEnabled) {
      throw new AppInputException("PND: No Debit on Account!!!");
    }

    // KYC CHECK
    await this.checkKycLimitByWalletId(
      wallet.id,
      params.amount,
    );

    // give overdraft when possible
    await this.walletOverdraftService.checkOverdraftStatus({
      walletId: wallet.id,
      amount: params.amount,
    });

    try {
      const resp = await this.ledgerService.queuedWithdraw({
        accountNumber: wallet.dataValues.ledgerAccountNumber,
        amount: params.amount,
        memo: params.memo,
      });

      // record activity
      this.walletActivityReport.emitWalletToBankEvent({
        narration: params.memo ?? "Wallet to bank transfer",
        amount: params.amount,
        fromAccount: {
          internalAccountId: wallet.accountNumber,
          name: wallet.accountName,
          balance: resp.balance,
          organizationId: wallet.organizationId ?? wallet.ownerId,
          ownerId: wallet.ownerId,
          walletId: wallet.id,
        },
        bankAccount: {
          accountName: params.metaData
            ? params.metaData.bankDetails.accountName
            : "",
          accountNumber: params.metaData
            ? params.metaData.bankDetails.accountNumber
            : "",
          bankName: params.metaData ? params.metaData.bankDetails.bankName : "",
          bankCode: params.metaData ? params.metaData.bankDetails.bankCode : "",
        },
        transactionId: params.metaData?.transactionId ?? "",
        reference: params.metaData?.reference ?? "",
      });

      return true;
    } catch (e) {
      console.log(e);
      return false;
    }
  }

  async fundWithdrawalWithPool(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
  }): Promise<boolean> {
    const withdrawnFromAdmin = await this.withdrawFromAdminPoolWallet({
      userAccountNumber: params.accountNumber,
      amount: params.amount,
      memo: `Transfer: N${params.amount} from ${params.accountNumber}`,
    });

    if (!withdrawnFromAdmin) {
      throw new AppInputException("Unable to perform withdrawal process!!!");
    }

    const success = await this.fundWithdrawal({
      accountNumber: params.accountNumber,
      amount: params.amount,
      memo: `Transfer: N${params.amount} from ${params.accountNumber}`,
    });

    return success;
  }

  async listWalletTransactionsByAccount(params: {
    queryFilter: IGetQueries;
    accountNumber: string;
  }): Promise<{
    data: LegderTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    console.log(params);
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet");
    }

    return this.ledgerService.listWalletTransactionsByAccount({
      queryFilter: params.queryFilter,
      accountNumber: wallet.dataValues.ledgerAccountNumber,
    });
  }

  async listWalletTransactionsNew(params: { queryInput: HttpFullQuery }) {
    return this.walletTxService.listWalletTransactions(params);
  }

  async fetchTransactionMetrics({
    organizationId,
  }: {
    organizationId: string[];
  }) {
    return await this.walletTxService.fetchTransactionMetrics({organizationId})
  }

  async fetchTransactionGrowth({
    organizationId,
  }: {
    organizationId: string[];
  }) {
    return await this.walletTxService.fetchTransactionGrowth({organizationId})
  }

  async listWalletTransactions(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
    }
  ): Promise<{
    data: WalletTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    return this.walletTxService.listWalletTransactionsOld(queryFilter, params);
  }

  async listLedgerTransactions(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
    }
  ): Promise<{
    data: LegderTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    return this.ledgerService.listWalletTransactions(queryFilter, params);
  }

  async setAccountLimit(params: {
    accountNumber: string;
    limitAmount: number;
  }): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet");
    }

    wallet.set("limitAmount", params.limitAmount);

    await wallet.save();

    return this.walletModelToInterface(wallet);
  }

  async getWalletTransactionById(
    transactionId: string
  ): Promise<WalletTransactionRepresentation> {
    return this.walletTxService.getWalletTransactionById(transactionId);
  }

  async getLedgerTransactionById(
    transactionId: string
  ): Promise<LegderTransactionRepresentation> {
    return this.ledgerService.getWalletTransactionById(transactionId);
  }

  async resolveWallets(params: {
    fromAccountNumber: string;
    toAccountNumber: string;
  }): Promise<{
    fromWallet: WalletModel;
    toWallet: WalletModel;
  }> {
    const fromWallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.fromAccountNumber,
      },
    });

    const toWallet = await this.walletRepo.findOne({
      where: {
        accountNumber: params.toAccountNumber,
      },
    });

    if (!fromWallet) {
      throw new AppInputException("Invalid outflow Wallet");
    }

    if (!toWallet) {
      throw new AppInputException("Invalid inflow Wallet");
    }

    if (toWallet.dataValues.status === WalletStatus.BLOCKED) {
      throw new AppInputException("Inflow Account Blocked");
    }

    if (fromWallet.dataValues.status === WalletStatus.BLOCKED) {
      throw new AppInputException("Outflow Account Blocked");
    }

    if (fromWallet.dataValues.pndEnabled) {
      throw new AppInputException("PND Error: No Debit on Account!!!");
    }

    return {
      toWallet,
      fromWallet,
    };
  }

  async updateWallet(params: {
    walletId: string;
    accountName?: string;
    currency?: string;
  }): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        id: params.walletId,
      },
    });

    if (!wallet) {
      throw new AppInputException("Invalid Wallet!!!");
    }

    if (params.accountName) {
      wallet.set("accountName", params.accountName);
    }

    if (params.currency) {
      wallet.set("currency", params.currency);
    }

    await wallet.save();

    // TODO: update on getPayed here

    return this.walletModelToInterface(wallet);
  }

  async handleInflow(params: {
    providerAccountNumber: string;
    amount: number;
    memo?: string;
    payload: any;
    provider?: string;
  }): Promise<{
    success: boolean;
    transactionId: string;
    shortTxRef: string;
  }> {
    const userAccount = await this.getUserAccountByProvider(
      params.providerAccountNumber
    );

    let externalRef = "";
    let sessionId = "";
    let externalWalletProvider = "";

    if (params.provider === "sterling") {
      externalRef = params.payload.PaymentReference;
      sessionId = params.payload.SessionID;
      externalWalletProvider = "sterling";

      if (await this.walletTxService.externalReferenceExists(externalRef)) {
        console.log(
          `External Transaction ${externalRef} Already exists... return true`
        );

        return {
          success: true,
          transactionId: "",
          shortTxRef: "",
        };
      }
    } else {
      externalRef = params.payload.transaction_id
        ? params.payload.transaction_id.toString()
        : undefined;
      sessionId = params.payload.source_session_id ?? undefined;
      externalWalletProvider = "payed";

      if (await this.walletTxService.externalReferenceExists(externalRef)) {
        // throw new AppInputException('External Transaction Already exists');
        console.log(
          `External Transaction ${externalRef} Already exists... return true`
        );
        return {
          success: true,
          transactionId: "",
          shortTxRef: "",
        };
      }
    }

    const tx = await this.walletTxService.createWalletTransaction({
      amount: params.amount,
      toAccountNumber: params.providerAccountNumber,
      memo: params.memo,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      type: WalletTransactionType.EXTERNAL,
      customerName: params.payload.account_name ?? "",
      status: WalletTransactionStatus.PENDING,
      ownerId: userAccount.ownerId,
      organizationId: userAccount.customer
        ? userAccount.customer.organizationId
        : undefined,
      externalRef,
      callbackMetaData: params.payload,
      sessionId,
      externalWalletProvider,
    });

    // const adminFunded = await this.fundAdminPoolWallet({
    //   providerAccountNumber: params.providerAccountNumber,
    //   amount: params.amount,
    //   memo: params.memo,
    //   userAccount,
    // });

    // if (!adminFunded) {
    //   throw new AppInputException('Error while funding Wallet');
    // }

    try {
      let success = false;
      const pendingWalletFund = await this.fundSupabaseTempWallet({
        accountNumber: userAccount.accountNumber,
        amount: params.amount,
        reference: tx.id,
      });

      if (pendingWalletFund.status === "success") {
        if (pendingWalletFund.overflow && pendingWalletFund.overflow > 0) {
          success = await this.fundWallet({
            accountNumber: userAccount.accountNumber,
            amount: pendingWalletFund.overflow,
            memo: params.memo,
            transactionId: tx.id,
            shortTxRef: tx.shortTxRef,
          });
        } else {
          success = true;
        }
      } else if (
        pendingWalletFund.status === "wallet_not_found" ||
        pendingWalletFund.status === "no_pending_balance"
      ) {
        success = await this.fundWallet({
          accountNumber: userAccount.accountNumber,
          amount: params.amount,
          memo: params.memo,
          transactionId: tx.id,
          shortTxRef: tx.shortTxRef,
        });
      }

      // const success = await this.fundWallet({
      //   accountNumber: userAccount.accountNumber,
      //   amount: params.amount,
      //   memo: params.memo,
      //   transactionId: tx.id,
      //   shortTxRef: tx.shortTxRef,
      // });

      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: success
          ? WalletTransactionStatus.SUCCESSFUL
          : WalletTransactionStatus.FAILED,
      });

      if(success) {
        // KYC CHECK
        await this.checkMaxDailyCumulativeCreditLimit({
          accountNumber: userAccount.accountNumber,
          txAmount: params.amount,
        })
      }

      return {
        success,
        transactionId: tx.id,
        shortTxRef: tx.shortTxRef ?? "",
      };
    } catch (e) {
      console.log(e);
      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.FAILED,
        reason: {
          error: e,
        },
      });

      return {
        success: false,
        transactionId: tx.id,
        shortTxRef: tx.shortTxRef ?? "",
      };
    }
  }

  async handleDynamicAccountInflow(params: {
    virtualAccountProfileId: string;
    virtualAccountNumber: string;
    settlementAccountNumber: string;
    settlementGroupId: string;
    accountName: string;
    amount: number;
    imediateSettlementAccountNumber?: string;
    memo?: string;
    payload: any;
  }): Promise<{
    success: boolean;
    txId: string;
    txRef: string;
  }> {
    const userAccount = await this.getUserAccount(
      params.settlementAccountNumber
    );

    let externalRef = "";
    let sessionId = "";

    externalRef = params.payload.PaymentReference;
    sessionId = params.payload.SessionID;

    if (!sessionId) {
      throw new AppInputException("Invalid session ID");
    }

    if (await this.walletTxService.externalReferenceExists(externalRef)) {
      throw new AppInputException(
        `External Transaction ${externalRef} Already exists... return true`
      );
    }

    let virtualAccountNumber = params.virtualAccountNumber;
    let clientRef = "";
    if (params.imediateSettlementAccountNumber) {
      virtualAccountNumber = `${params.virtualAccountNumber}(to___${params.imediateSettlementAccountNumber})`;
      clientRef = `${params.virtualAccountProfileId}_x_${virtualAccountNumber}-${sessionId}_x_${params.settlementGroupId}`;
    } else {
      clientRef = `${params.virtualAccountProfileId}__${virtualAccountNumber}-${sessionId}__${params.settlementGroupId}`;
    }

    const tx = await this.walletTxService.createWalletTransaction({
      amount: params.amount,
      toAccountNumber: params.settlementAccountNumber,
      memo: params.memo,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      type: WalletTransactionType.EXTERNAL,
      customerName: params.accountName,
      status: WalletTransactionStatus.PENDING,
      ownerId: userAccount.ownerId,
      organizationId: userAccount.customer
        ? userAccount.customer.organizationId
        : undefined,
      externalRef,
      callbackMetaData: params.payload,
      sessionId,
      externalWalletProvider: "sterling",
      clientRef,
    });

    try {
      const success = await this.fundWallet({
        accountNumber: userAccount.accountNumber,
        amount: params.amount,
        memo: params.memo,
        transactionId: tx.id,
        shortTxRef: tx.shortTxRef,
      });

      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: success
          ? WalletTransactionStatus.SUCCESSFUL
          : WalletTransactionStatus.FAILED,
      });

      if (params.imediateSettlementAccountNumber) {
        const iWallet = await this.getUserAccount(
          params.imediateSettlementAccountNumber
        );

        const resp = await this.walletToWalletTransfer({
          amount: params.amount,
          memo: `Virtual Account Inflow from ${params.accountName} (${virtualAccountNumber})`,
          fromAccountNumber: userAccount.accountNumber,
          toAccountNumber: iWallet.accountNumber,
          ownerId: userAccount.ownerId,
          organizationId: userAccount.organizationId,
        });

        if (!resp.successful) {
          throw new AppInputException(
            "Unable to move funds to immediate settlement account"
          );
        }
      }

      return {
        success,
        txId: tx.id,
        txRef: tx.shortTxRef ?? "",
      };
    } catch (e) {
      console.log(e);
      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.FAILED,
        reason: {
          error: e,
        },
      });

      return {
        success: false,
        txId: tx.id,
        txRef: tx.shortTxRef ?? "",
      };
    }
  }

  async createOutInflowTx(params: {
    fromAccountNumber: string;
    toAccountNumber: string;
    amount: number;
    memo?: string;
    accountName: string;
    organizationId?: string;
    ownerId?: string;
    clientRef?: string;
    chargeTxId?: string;
    externalAccountDetail?: any;
    posSettlementTag?: string;
    provider?: string;
    attachmentUrl?: string;
  }): Promise<WalletTransactionRepresentation> {
    const tx = await this.walletTxService.createWalletTransaction({
      amount: -1 * params.amount,
      fromAccountNumber: params.fromAccountNumber,
      toAccountNumber: params.toAccountNumber,
      memo: params.memo,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      type: WalletTransactionType.EXTERNAL,
      status: WalletTransactionStatus.PENDING,
      customerName: params.accountName,
      organizationId: params.organizationId,
      ownerId: params.ownerId,
      clientRef: params.clientRef,
      chargeTxId: params.chargeTxId,
      externalAccountDetail: params.externalAccountDetail,
      posSettlementTag: params.posSettlementTag,
      externalWalletProvider: params.provider,
      attachmentUrl: params.attachmentUrl,
    });

    return tx;
  }

  async createChargeTx(params: {
    fromAccountNumber: string;
    toAccountNumber: string;
    amount: number;
    memo?: string;
    accountName: string;
    organizationId?: string;
    ownerId?: string;
  }): Promise<WalletTransactionRepresentation> {
    const tx = await this.walletTxService.createWalletTransaction({
      amount: params.amount,
      fromAccountNumber: params.fromAccountNumber,
      toAccountNumber: params.toAccountNumber,
      memo: params.memo,
      paymentMethod: PaymentMethod.WALLET_TO_WALLET,
      type: WalletTransactionType.INTERNAL,
      status: WalletTransactionStatus.PENDING,
      customerName: params.accountName,
      organizationId: params.organizationId,
      ownerId: params.ownerId,
    });

    return tx;
  }

  async handleOutflow(params: {
    accountNumber: string;
    amount: number;
    txRef: string;
    callbackStatus: boolean;
    orgTxFee?: number;
    sessionId?: string;
    isCallbackHandler: boolean;
    bankDetails?: any;
    shortReference: string;
    callbackMetaData?: any;
  }): Promise<{
    success: boolean;
    reference?: string;
  }> {
    if (params.isCallbackHandler) {
      // ACTIVATED DURING PAYED CALLBACK
      const transactionId = params.callbackMetaData
        ? params.callbackMetaData.transaction_id
        : undefined;
      const tx = await this.walletTxService.getWalletTransactionById(
        params.txRef
      );

      if (
        tx.status === WalletTransactionStatus.SUCCESSFUL ||
        tx.status === WalletTransactionStatus.FAILED
      ) {
        return {
          success:
            tx.status === WalletTransactionStatus.SUCCESSFUL ? true : false,
          reference: tx.clientRef,
        };
      }

      if (params.callbackStatus) {
        await this.walletTxService.updateTransactionStatus({
          txId: tx.id,
          status: WalletTransactionStatus.SUCCESSFUL,
          sessionId: params.sessionId,
          externalTxId: transactionId,
        });

        return {
          success: true,
          reference: tx.clientRef,
        };
      } else {
        // INITIATE REVERSAL HERE
        // const amount = params.amount;

        // const success = await this.fundWallet({
        //   accountNumber: params.accountNumber,
        //   amount,
        //   memo: `Transfer Reversal: N${params.amount} to ${params.accountNumber}`,
        // });

        await this.walletTxService.updateTransactionStatus({
          txId: tx.id,
          status: WalletTransactionStatus.FAILED,
          sessionId: params.sessionId,
          externalTxId: transactionId,
        });

        const userAccount = await this.getUserAccount(params.accountNumber);

        await this.walletTxService.createWalletTransaction({
          amount: params.amount,
          toAccountNumber: params.accountNumber,
          memo: `Transfer Reversal: N${params.amount} to ${params.accountNumber}`,
          paymentMethod: PaymentMethod.WALLET_TO_WALLET,
          type: WalletTransactionType.INTERNAL,
          customerName: tx.customerName,
          status: WalletTransactionStatus.PENDING,
          ownerId: userAccount.ownerId,
          organizationId: tx.organizationId,
          reversedTxId: tx.id,
          callbackMetaData: params.callbackMetaData,
        });

        return {
          success: true,
          reference: tx.clientRef,
        };
      }
    } else {
      const success = await this.fundWithdrawal({
        accountNumber: params.accountNumber,
        amount: params.amount,
        memo: `Transfer: N${params.amount} from ${params.accountNumber}`,
        metaData: {
          bankDetails: params.bankDetails,
          transactionId: params.txRef,
          reference: params.shortReference,
        },
      });

      return {
        success,
      };
    }
  }

  async reverseTransaction(params: { txId: string }): Promise<void> {
    const tx = await this.walletTxService.getWalletTransactionById(params.txId);

    if (!tx.reversedTxId) {
      throw new AppInputException("Transaction does not have reversed TX ID");
    }

    if (tx.status === WalletTransactionStatus.SUCCESSFUL) {
      throw new AppInputException("Transaction already reversed!!!");
    }

    if (!tx.toAccount) {
      throw new AppInputException("To account empty or invalid");
    }

    const revTx = await this.walletTxService.getWalletTransactionById(
      tx.reversedTxId
    );

    if (revTx.status !== WalletTransactionStatus.FAILED) {
      throw new AppInputException(
        "Transaction to be reversed must be in failed status!!!"
      );
    }

    const success = await this.fundWallet({
      accountNumber: tx.toAccount.accountNumber,
      amount: tx.amount,
      memo: `Transfer Reversal: N${tx.amount} to ${tx.toAccount.accountNumber}`,
    });

    if (success) {
      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.SUCCESSFUL,
      });
    }
  }

  async createReversalForExternalOutflow(params: {
    transactionId: string;
  }): Promise<string> {
    const tx = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId
    );

    if (!tx) {
      throw new AppInputException("Invalid transaction ID");
    }

    if (tx.status !== WalletTransactionStatus.FAILED) {
      throw new AppInputException(
        "Reversal can only be created for failed wallet transaction"
      );
    }

    const reversalExists =
      await this.walletTxService.getRawReversalWalletTransactionById(
        params.transactionId
      );

    if (reversalExists) {
      throw new AppInputException(
        "Reversal transaction already exists for the given transaction ID"
      );
    }

    const reversalTx = await this.walletTxService.createWalletTransaction({
      amount: tx.amount,
      toAccountNumber: tx.fromAccountNumber,
      memo: `Transfer Reversal: N${tx.amount} to ${tx.fromAccountNumber}`,
      paymentMethod: PaymentMethod.WALLET_TO_WALLET,
      type: WalletTransactionType.INTERNAL,
      customerName: tx.customerName,
      status: WalletTransactionStatus.PENDING,
      ownerId: tx.ownerId,
      organizationId: tx.organizationId,
      reversedTxId: tx.id,
      callbackMetaData: tx.callbackMetaData,
    });

    return reversalTx.id;
  }

  async countAssociatedWallets(userId: string): Promise<number> {
    const count = await this.walletRepo.count({
      where: {
        ownerId: userId,
      },
    });

    return count;
  }

  async fundAdminPoolWallet(params: {
    providerAccountNumber: string;
    amount: number;
    memo?: string;
    userAccount: IWallet;
  }): Promise<boolean> {
    const providerAccount = await WalletProviderLinkModel.findOne({
      where: {
        providerAccountNumber: params.providerAccountNumber,
      },
    });

    const orgOwner =
      await this.organizationMembershipService.getOrganizationOwner(
        params.userAccount.organizationId
      );

    if (!orgOwner) {
      throw new AppInputException("Invalid organization owner");
    }

    const adminAccount = await this.getAdminAccountByProvider({
      provider: providerAccount?.dataValues.provider,
      adminUserId: orgOwner.dataValues.id,
      organizationId: params.userAccount.organizationId,
    });

    const success = await this.fundWallet({
      accountNumber: adminAccount.accountNumber,
      amount: params.amount,
      memo: params.memo,
    });

    return success;
  }

  async withdrawFromAdminPoolWallet(params: {
    amount: number;
    memo?: string;
    userAccountNumber: string;
  }): Promise<boolean> {
    const userAccount = await this.getUserAccount(params.userAccountNumber);
    const orgOwner =
      await this.organizationMembershipService.getOrganizationOwner(
        userAccount.organizationId
      );

    if (!orgOwner) {
      throw new AppInputException("Invalid organization owner");
    }

    const adminAccount = await this.getAdminAccountByProvider({
      provider: WalletProvider.PAYED,
      adminUserId: orgOwner.dataValues.id,
      organizationId: userAccount.organizationId,
    });

    const success = await this.fundWithdrawal({
      accountNumber: adminAccount.accountNumber,
      amount: params.amount,
      memo: params.memo,
    });

    return success;
  }

  async getTransactionStatusByExternalRef(params: {
    externalReference?: string;
    clientRef?: string;
  }): Promise<WalletTransactionStatus | undefined> {
    return this.walletTxService.getStatusByExternalReference(params);
  }

  async assignPoolWallet(params: {
    organizationId: string;
    accountNumber: string;
    poolWalletName: string;
    description?: string;
  }): Promise<PoolWalletType> {
    const poolWalletName = params.poolWalletName.toLocaleLowerCase();

    const poolWallet = await PoolWalletModel.findOne({
      where: {
        organizationId: params.organizationId,
        name: poolWalletName,
      },
    });

    if (!poolWallet) {
      const resp = await PoolWalletModel.create({
        organizationId: params.organizationId,
        accountNumber: params.accountNumber,
        name: poolWalletName,
        description: params.description,
      });

      return resp.dataValues;
    } else {
      poolWallet.set("name", poolWalletName);
      poolWallet.set("accountNumber", params.accountNumber);
      poolWallet.set("organizationId", params.organizationId);

      if (params.description) {
        poolWallet.set("description", params.description);
      }

      await poolWallet.save();

      return poolWallet.dataValues;
    }
  }

  async listOrganizationPoolWallets(params: {
    organizationId: string;
  }): Promise<PoolWalletType[]> {
    const poolWallets = await PoolWalletModel.findAll({
      where: {
        organizationId: params.organizationId,
      },
    });

    return poolWallets.map((w) => w.dataValues);
  }

  async getPoolWalletByName(params: {
    organizationId: string;
    name: string;
  }): Promise<PoolWalletType | undefined> {
    const poolWallet = await PoolWalletModel.findOne({
      where: {
        organizationId: params.organizationId,
        name: params.name.toLocaleLowerCase(),
      },
    });

    if (!poolWallet) {
      return;
    }

    return poolWallet.dataValues;
  }

  async getLedgerPoolWallet(params: {
    organizationId: string;
  }): Promise<IWallet> {
    const orgOwner =
      await this.organizationMembershipService.getOrganizationOwner(
        params.organizationId
      );

    if (!orgOwner) {
      throw new AppInputException("Invalid organization owner");
    }

    const adminAccount = await this.getAdminAccountByProvider({
      provider: WalletProvider.PAYED,
      adminUserId: orgOwner.dataValues.id,
      organizationId: params.organizationId,
    });

    return adminAccount;
  }

  async countOrganizationWallets(organizationId: string): Promise<number> {
    const count = await this.walletRepo.count({
      where: {
        organizationId,
      },
    });

    return count;
  }

  async listOrganizationWallets(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
    }
  ): Promise<{
    data: Model<WalletModel, WalletModel>[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    const whereFilter: {
      ownerId?: string;
      organizationId?: string;
    } = {};

    if (params.ownerId) {
      whereFilter.ownerId = params.ownerId;
    }

    if (params.organizationId) {
      whereFilter.organizationId = params.organizationId;
    }

    const response = await this.walletPaginationService.paginate({
      model: WalletModel,
      where: whereFilter,
      pagination: queryFilter,
    });

    return response;
  }

  @OnEvent("create.org.baswallet")
  async createOrganizationBaseWallet(payload: {
    organizationId: string;
    currency: string;
    ownerId: string;
    accountName: string;
  }): Promise<void> {
    const wallet = await this.createWallet(payload, true);

    await this.payedQueue.add("payed-create-account-sync", {
      accountNumber: wallet.accountNumber,
      accountName: payload.accountName,
    });
  }

  async runHealthChecks() {
    const pageSize = 50;
    let pageNumber = 1;
    let wallets: WalletModel[];
    let walletCount = 1;
    const unbalancedWallets: {
      balanced: boolean;
      ledgerAccounts: LedgerAccountStatusInfo[];
      walletAccountNumber: string;
    }[] = [];

    do {
      wallets = await this.walletRepo.findAll({
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
      });

      for (const wallet of wallets) {
        const walletInfostatus = await this.ledgerService.getAccountStatus(
          wallet.dataValues.ledgerAccountNumber
        );

        if (!walletInfostatus.balanced) {
          unbalancedWallets.push({
            ...walletInfostatus,
            ledgerAccounts: walletInfostatus.accounts,
            walletAccountNumber: wallet.dataValues.accountNumber,
          });
        }

        console.log(walletInfostatus);
      }

      walletCount += wallets.length;
      pageNumber += 1;
    } while (wallets.length === pageSize);

    return {
      totalWalletsProcessed: walletCount,
      unbalancedWallets,
    };
  }

  async syncWalletBalances(params: { organizationId?: string }): Promise<void> {
    console.log("INITializing wallet sync");
    const orgWalletMap = new Map<string, number>();
    const filter: any = {};
    const pageSize = 100;
    let pageNumber = 1;
    let wallets: WalletModel[] = [];

    if (params.organizationId) {
      filter.organizationId = params.organizationId;
    }

    do {
      console.log("page Number:", pageNumber);
      wallets = await this.walletRepo.findAll({
        where: filter,
        offset: (pageNumber - 1) * pageSize,
        limit: pageSize,
      });

      for (const wallet of wallets) {
        console.log("Processing wallet:", wallet.accountNumber);
        const ledgerAccount = await this.ledgerService.getAccount(
          wallet.dataValues.ledgerAccountNumber
        );
        const currentBalance = Number(ledgerAccount.balance);
        const key = wallet.organizationId ?? wallet.ownerId;

        const prevBalance = orgWalletMap.get(key);

        if (prevBalance) {
          orgWalletMap.set(key, prevBalance + currentBalance);
        } else {
          orgWalletMap.set(key, currentBalance);
        }

        console.log("Done with:", wallet.accountNumber);
      }

      pageNumber += 1;
    } while (wallets.length === pageSize);

    for (const [key, balance] of orgWalletMap.entries()) {
      console.log("Balance:", balance);
      // record wallet activity
      this.walletActivityReport.emitPeripheralEvent({
        name: "organization_balance_sync",
        internalAccountId: "",
        accountName: "",
        description: `Organization Wallet Balance Sync`,
        organizationId: key,
        balance: balance,
      });
    }
  }

  async fundWalletLedgerRaw(params: {
    ledgerAccountNumber: string;
    amount: number;
    memo?: string;
  }): Promise<
    | {
        balance: number;
        tx: any;
      }
    | undefined
  > {
    // const wallet = await this.walletRepo.findOne({
    //   where: {
    //     accountNumber: params.accountNumber,
    //   },
    // });

    // if (!wallet) {
    //   throw new AppInputException('Invalid Wallet');
    // }

    try {
      const resp = await this.ledgerService.queuedFundAccount({
        accountNumber: params.ledgerAccountNumber,
        amount: params.amount,
        memo: params.memo ?? `Pool Account fund with ${params.amount}`,
      });

      return resp;
    } catch (e) {
      console.log(e);
    }
  }

  async walletLedgerWithdrawalRaw(params: {
    ledgerAccountNumber: string;
    amount: number;
    memo?: string;
  }): Promise<
    | {
        balance: number;
        tx: any;
      }
    | undefined
  > {
    // const wallet = await this.walletRepo.findOne({
    //   where: {
    //     accountNumber: params.accountNumber,
    //   },
    // });

    // if (!wallet) {
    //   throw new AppInputException('Invalid Wallet');
    // }

    try {
      const resp = await this.ledgerService.queuedWithdraw({
        accountNumber: params.ledgerAccountNumber,
        amount: params.amount,
        memo: params.memo,
      });

      return resp;
    } catch (e) {
      console.log(e);
    }
  }

  async emitPoolWalletBalanceEvent(params: { poolWalletTag: string }) {
    await this.walletActivityReport.emitPoolWalletBalance(params);
  }

  private async generateAccountNumber(params: {
    prefix?: string;
  }): Promise<string> {
    if (params.prefix && params.prefix.length !== 3) {
      throw new AppInputException("Wallet Prefix must have length 3");
    }

    if (params.prefix && isNaN(Number(params.prefix))) {
      throw new AppInputException("Wallet Prefix must be a number");
    }

    const accountLen = params.prefix ? 7 : 10;
    const accountNumberGenerator = customAlphabet("0123456789", accountLen);
    const accountNumberGen = accountNumberGenerator();
    const accountNumber = `${params.prefix ?? ""}` + accountNumberGen;

    const acct = await this.walletRepo.findOne({
      where: {
        accountNumber,
      },
    });

    if (acct) {
      return await this.generateAccountNumber(params);
    }

    return accountNumber;
  }

  private async getAdminAccount(): Promise<IWallet> {
    const superAdmin = await UserModel.findOne({
      where: { type: USER_TYPE.SUPER_ADMIN },
    });

    if (!superAdmin) {
      throw new AppException("Unable to find pool account owner!!!");
    }

    const adminAccounts = await this.listUserAccounts(superAdmin.dataValues.id);

    if (!adminAccounts.length) {
      throw new AppException("Pool account not found!!!");
    }

    return adminAccounts[0];
  }

  private async walletTransfer(params: {
    toAccountNumber: string;
    fromAccountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
    externalRef?: string;
    chargeTxId?: string;
    clientRef?: string;
    posSettlementTag?: string;
    lienReference?: string;
    paymentMethod?: PaymentMethod;
  }): Promise<{
    successful: boolean;
    txId: string;
    txRef: string;
  }> {
    // 1. resolve user wallets
    const { toWallet, fromWallet } = await this.resolveWallets({
      toAccountNumber: params.toAccountNumber,
      fromAccountNumber: params.fromAccountNumber,
    });

    // KYC CHECK
    await this.checkMaxDailyCumulativeDebitLimit({
      wallet: fromWallet,
      txAmount: params.amount,
    });

    // give overdraft when possible
    await this.walletOverdraftService.checkOverdraftStatus({
      walletId: fromWallet.id,
      amount: params.amount,
    });

    // TODO: check balance
    const wal = await this.getUserAccount(params.fromAccountNumber);
    if (Number(wal.balance) <= 0) {
      throw new AppInputException("Negative or zero balance on From Account");
    }

    // 2. Create wallet transaction
    const tx = await this.walletTxService.createWalletTransaction({
      amount:
        fromWallet.dataValues.ownerId === params.ownerId
          ? -1 * params.amount
          : params.amount,
      fromAccountNumber: params.fromAccountNumber,
      toAccountNumber: params.toAccountNumber,
      memo: params.memo,
      paymentMethod: params.paymentMethod ?? PaymentMethod.WALLET_TO_WALLET,
      type: WalletTransactionType.INTERNAL,
      status: WalletTransactionStatus.PENDING,
      customerName: toWallet.dataValues.accountName,
      ownerId: params.ownerId,
      organizationId: params.organizationId,
      externalRef: params.externalRef,
      chargeTxId: params.chargeTxId,
      clientRef: params.clientRef,
      posSettlementTag: params.posSettlementTag,
    });

    // 3. Transfer money from fromAcccount to toAccount
    try {
      const transferResp = await this.ledgerService.queuedFundTransfer({
        toAccount: { 
          accountNumber: toWallet.dataValues.ledgerAccountNumber,
          ownerId: toWallet.dataValues.ownerId,
          organizationId: toWallet.dataValues.organizationId,
        },
        fromAccount: {
          accountNumber: fromWallet.dataValues.ledgerAccountNumber,
          ownerId: fromWallet.dataValues.ownerId,
          organizationId: fromWallet.dataValues.organizationId,
          lienReference: params.lienReference,
        },
        amount: params.amount,
        memo: `Funds transfer from ${params.fromAccountNumber} to ${params.toAccountNumber}`,
      });

      // record activity
      this.walletActivityReport.emitWalletToWalletEvent({
        reference: tx.shortTxRef ?? "",
        toAccount: {
          internalAccountId: params.toAccountNumber,
          name: toWallet.accountName,
          balance: transferResp.toTx.balance,
          organizationId: toWallet.organizationId ?? toWallet.ownerId,
          ownerId: toWallet.ownerId,
          walletId: toWallet.id,
        },
        fromAccount: {
          internalAccountId: params.fromAccountNumber,
          name: fromWallet.accountName,
          balance: transferResp.fromTx.balance,
          organizationId: fromWallet.organizationId ?? fromWallet.ownerId,
          ownerId: fromWallet.ownerId,
          walletId: fromWallet.id,
        },
        amount: params.amount,
        narration:
          params.memo ??
          `Funds transfer from ${params.fromAccountNumber} to ${params.toAccountNumber}`,
        transactionId: tx.id,
      });

      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.SUCCESSFUL,
      });

      return {
        successful: true,
        txId: tx.id,
        txRef: tx.shortTxRef ?? "",
      };
    } catch (e) {
      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.FAILED,
        reason: {
          error: e,
        },
      });

      return {
        successful: false,
        txId: "",
        txRef: "",
      };
    }
  }

  private async walletModelToInterface(
    wallet: WalletModel,
    fetchBalance = true
  ): Promise<IWallet> {
    let balance = "0";
    if (fetchBalance) {
      const ledgerAccount = await this.ledgerService.getAccount(
        wallet.dataValues.ledgerAccountNumber
      );
      balance = ledgerAccount.balance.toString();
    }

    const providers = await this.listAccountProviders({
      accountNumber: wallet.dataValues.accountNumber,
    });
    // TODO: fetch pending balance here
    // const trueBalance = 0 + Number(balance);
    let trueBalance = 0;
    const pendingBalance = await this.getPendingBalance(
      wallet.dataValues.accountNumber
    );

    console.log(
      `Balances (${wallet.dataValues.accountNumber}):`,
      "Pending Bal:",
      pendingBalance,
      "Ledger Bal:",
      balance
    );

    if (pendingBalance < 0) {
      if (balance) {
        trueBalance = Number(balance) - Math.abs(pendingBalance);
      } else {
        trueBalance = pendingBalance;
      }
    } else if (pendingBalance > 0) {
      if (balance) {
        // trueBalance = pendingBalance + Number(balance);
        trueBalance = Number(balance);
      } else {
        // trueBalance = pendingBalance;
        trueBalance = Number(balance);
      }
    } else {
      trueBalance = Number(balance);
    }

    return {
      accountNumber: wallet.dataValues.accountNumber,
      accountName: wallet.dataValues.accountName,
      currency: wallet.dataValues.currency,
      ledgerAccountNumber: wallet.dataValues.ledgerAccountNumber,
      balance: trueBalance.toString(),
      walletId: wallet.dataValues.id,
      ownerId: wallet.dataValues.ownerId,
      walletProviders: providers,
      createdAt: new Date(Number(wallet.dataValues.createdAt)).toISOString(),
      status: wallet.dataValues.status,
      organizationId: wallet.dataValues.organizationId,
      tag: wallet.tag,
    };
  }

  computeServiceCharge(amount: number): number {
    if (amount <= 5000) {
      return 10;
    } else if (amount >= 5001 && amount <= 50000) {
      return 25;
    } else if (amount > 5000) {
      return 50;
    }

    return 50;
  }

  async tempWithdrawal(params: {
    ledgerAccountNumber: string;
    amount: number;
    memo?: string;
  }): Promise<{
    balance: number;
  }> {
    const resp = await this.ledgerService.queuedWithdraw({
      accountNumber: params.ledgerAccountNumber,
      amount: params.amount,
      memo: params.memo,
    });

    return resp;
  }

  async listLedgerTransactionsByAccount(params: {
    accountNumber: string;
  }): Promise<
    {
      amount: number;
      type: JournalType;
      memo?: string;
      createdAt: string;
    }[]
  > {
    return this.ledgerService.listLedgerTransactionsByAccount(params);
  }

  async getPendingBalance(accountNumber: string): Promise<number> {
    try {
      const sql = `SELECT balance FROM temp_little_wallets WHERE account_number = '${accountNumber}'`;

      if (!this.pgClient5) {
        this.pgClient5 = new Client({
          connectionString: process.env.V2_SUPABASE_DATABASE_URL,
        });
        await this.pgClient5.connect();
      }

      try {
        const res = await this.pgClient5.query(sql);
        const rows = <Record<string, unknown>[]>res.rows;

        console.log("Fetched", rows.length);

        if (rows[0]) {
          return Number(rows[0].balance);
        }

        return 0;
      } catch (e) {
        console.log("Postgres error", e);

        throw e;
      }
    } catch (e) {
      console.log(e);
      return 0;
    }

    // return 0;
  }

  async getUserBalances(accountNumber: string): Promise<{
    supabaseBalance: number;
    ledgerBalance: number;
  }> {
    const userWallet = await this.walletRepo.findOne({
      where: {
        accountNumber,
      },
    });

    if (!userWallet) {
      throw new AppInputException("Invalid account number");
    }

    const ledgerAccount = await this.ledgerService.getAccount(
      userWallet.dataValues.ledgerAccountNumber
    );
    const supabaseBalance = await this.getPendingBalance(accountNumber);
    const ledgerBalance = Number(ledgerAccount.balance);

    return {
      supabaseBalance,
      ledgerBalance,
    };
  }

  async fundSupabaseTempWallet(params: {
    accountNumber: string;
    amount: number;
    reference: string;
  }): Promise<{
    message?: string;
    status: string;
    overflow?: number;
  }> {
    try {
      const sql = `SELECT * FROM temp_little_wallets WHERE account_number = '${params.accountNumber}'`;

      if (!this.pgClient5) {
        this.pgClient5 = new Client({
          connectionString: process.env.V2_SUPABASE_DATABASE_URL,
        });
        await this.pgClient5.connect();
      }

      const pendingBalance = await this.getPendingBalance(params.accountNumber);

      if (pendingBalance >= 0) {
        return {
          status: "no_pending_balance",
        };
      }

      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      if (!rows[0]) {
        return {
          status: "wallet_not_found",
        };
      }

      let balance = Number(rows[0].balance);
      const prevBalance = balance;
      const transactions = <
        {
          amount: number;
          prevBalance: number;
          reference: string;
        }[]
      >rows[0].repayment_transactions;

      balance = balance + params.amount;
      transactions.push({
        amount: params.amount,
        prevBalance,
        reference: params.reference,
      });

      const sql2 = `UPDATE temp_little_wallets SET balance = $1, repayment_transactions = $2 WHERE account_number = '${params.accountNumber}'`;
      await this.pgClient5.query(sql2, [
        balance < 0 ? balance : 0,
        JSON.stringify(transactions),
      ]);

      return {
        status: "success",
        overflow: balance,
      };
    } catch (e) {
      console.log(e);
      return {
        status: "failed",
        message: e.toString(),
      };
    }
  }

  async listWalletTransactionsByAccountNumber(params: {
    accountNumber: string;
    query: PaginationQueryDto;
  }): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    const wallet = await this.getUserAccount(params.accountNumber);
    const provider = wallet.walletProviders[0];
    let filter: any = {
      $or: [
        {
          toAccountNumber: params.accountNumber,
        },
        {
          fromAccountNumber: params.accountNumber,
        },
      ],
    };

    if (provider) {
      filter = {
        $or: [
          {
            toAccountNumber: params.accountNumber,
          },
          {
            fromAccountNumber: params.accountNumber,
          },
          {
            toAccountNumber: provider.providerAccountNumber,
          },
        ],
      };
    }

    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });
    const walletTransactions: {
      data: TransactionByWalletDto;
      includes?: any;
    }[] = [];

    for (const tx of resp.list) {
      let type = "debit";

      if (
        tx.data.toAccountNumber === wallet.accountNumber ||
        (provider && tx.data.toAccountNumber === provider.providerAccountNumber)
      ) {
        type = "credit";
      }
      walletTransactions.push({
        data: {
          id: tx.data.id,
          date: new Date(Number(tx.data.createdAt)).toISOString(),
          accountNumber: provider ? provider.providerAccountNumber : "",
          internalAccountId: wallet.accountNumber,
          accountName: wallet.accountName ?? "",
          amount: tx.data.amount,
          type,
          status: tx.data.status,
          metaData: tx.data.txMetaData,
          reversedTxId: tx.data.reversedTxId,
          externalAccountDetail: tx.data.externalAccountDetail,
          memo: tx.data.memo,
        },
        includes: tx.includes,
      });
    }

    return {
      list: walletTransactions,
      vector: resp.vector,
      total: resp.total,
    };
  }

  async listEntireVirtualAccountInflow(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
    status?: string;
    virtualAccountNumber?: string;
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      virtualAccountNumber: string;
    }[];
    total: number;
  }> {
    return this.listEntireAllVirtualAccountInflows(params);
  }

  async listEntireVirtualAccountOutflow(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
    status?: string;
    internalAccountNumber?: string;
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      internalAccountNumber: string;
    }[];
    total: number;
  }> {
    return this.listEntireAllVirtualAccountOuflows(params);
  }

  async listPayedSupabasePendingOrFailedInflows(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      virtualAccountNumber: string;
    }[];
    total: number;
  }> {
    const tableName = "payed_inflow";
    let whereClause = `WHERE virtual_account_number ilike '868%' AND (status = 'pending' OR status = 'failed')`;
    const pageSize = params.pagination ? params.pagination.pageSize : 100;
    const pageNumber = params.pagination ? params.pagination.pagenNumber : 1;
    const order =
      params.pagination && params.pagination.order === "NEWEST_FIRST"
        ? "DESC"
        : "ASC";

    const countSql = `SELECT count(*) FROM ${tableName} ` + whereClause;

    whereClause += `ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (pageNumber - 1) * pageSize
    }`;

    const sql = `SELECT * FROM ${tableName} ` + whereClause;

    console.log("SQL:", sql, "Count SQL:", countSql);

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, any>[]>res.rows;
      const countQueryResp = await this.pgClient5.query(countSql);
      const countRes = countQueryResp.rows as [{ count: string }];

      let dataList: {
        amount: string;
        createdAt: string;
        id: string;
        metaData?: string;
        provider?: string;
        status: string;
        virtualAccountNumber: string;
      }[] = [];
      const total = Number(countRes[0].count);

      dataList = rows.map((d) => {
        return {
          amount: d.amount,
          createdAt: d.created_at,
          id: d.id,
          metaData: d.meta_data,
          provider: d.provider,
          status: d.status ?? "",
          virtualAccountNumber: d.virtual_account_number,
        };
      });

      return {
        data: dataList,
        total,
      };
    } catch (e) {
      console.log("Postgres error", e);

      throw e;
    }
  }

  async listPayedSupabasePendingOrFailedOutflows(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      internalAccountNumber: string;
    }[];
    total: number;
  }> {
    const tableName = "payed_outflow";
    let whereClause = `WHERE virtual_account_number not ilike '868%' AND (status = 'pending' OR  status = 'failed') `;
    const pageSize = params.pagination ? params.pagination.pageSize : 100;
    const pageNumber = params.pagination ? params.pagination.pagenNumber : 1;
    const order =
      params.pagination && params.pagination.order === "NEWEST_FIRST"
        ? "DESC"
        : "ASC";

    const countSql = `SELECT count(*) FROM ${tableName} ` + whereClause;

    whereClause += `ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (pageNumber - 1) * pageSize
    }`;

    const sql = `SELECT * FROM ${tableName} ` + whereClause;

    console.log("SQL:", sql, "Count SQL:", countSql);

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, any>[]>res.rows;
      const countQueryResp = await this.pgClient5.query(countSql);
      const countRes = countQueryResp.rows as [{ count: string }];

      let dataList: {
        amount: string;
        createdAt: string;
        id: string;
        metaData?: string;
        provider?: string;
        status: string;
        internalAccountNumber: string;
      }[] = [];
      const total = Number(countRes[0].count);

      dataList = rows.map((d) => {
        return {
          amount: d.amount,
          createdAt: d.created_at,
          id: d.id,
          metaData: d.meta_data,
          provider: d.provider,
          status: d.status ?? "",
          internalAccountNumber: d.virtual_account_number,
        };
      });

      return {
        data: dataList,
        total,
      };
    } catch (e) {
      console.log("Postgres error", e);

      throw e;
    }
  }

  async retryVirtualAccountInflow(params: {
    transactionId: string;
    type: "inflow" | "outflow";
  }): Promise<void> {
    const tableName =
      params.type === "inflow" ? "payed_inflow" : "payed_outflow";
    const sql = `SELECT * FROM ${tableName} WHERE id = '${params.transactionId}'`;

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, any>[]>res.rows;

      if (!rows[0]) {
        throw new AppInputException("Invalid supabase transaction ID");
      }

      if (rows[0].status === "success") {
        throw new AppInputException(
          "Supabase transaction already successful!!!"
        );
      }

      const externalRef = rows[0].external_ref;
      const status = await this.walletTxService.getStatusByExternalReference({
        externalRef,
      });

      if (status) {
        throw new AppInputException("Transaction already exists on v3");
      }

      await this.payedService.payedCallbackHandler({
        event: params.type,
        data: rows[0].meta_data,
      });

      await this.pgClient5.query(
        `UPDATE ${tableName} SET status = 'success' WHERE id = '${params.transactionId}'`
      );
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async updateSupabaseVirtualAccountTransactionStatus(params: {
    transactionId: string;
    status: string;
    type: "inflow" | "outflow";
  }): Promise<void> {
    const tableName =
      params.type === "inflow" ? "payed_inflow" : "payed_outflow";
    const statusList = ["success", "failed", "pending"];
    if (!statusList.includes(params.status)) {
      throw new AppInputException("Invalid status");
    }
    const sql = `UPDATE ${tableName} SET status = '${params.status}' WHERE id = '${params.transactionId}'`;

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    await this.pgClient5.query(sql);
  }

  async sumVirtualBalance(params: {
    organizationId?: string;
    ownerId?: string;
    appId?: string;
    payrollAppId?: string;
    organizationIds?: string[];
  }): Promise<{
    balance: number;
  }> {
    let whereCondition = "";

    if (params.organizationId) {
      whereCondition += `organization_id = '${params.organizationId}'`;
    }

    if (params.organizationIds) {
      whereCondition = `organization_id IN (${params.organizationIds})`;
    }

    if (params.ownerId) {
      whereCondition += whereCondition
        ? ` AND owner_id = '${params.ownerId}'`
        : `owner_id = '${params.ownerId}'`;
    }

    if (params.appId) {
      whereCondition += whereCondition
        ? ` AND app_id = '${params.appId}'`
        : `app_id = '${params.appId}'`;
    }

    if (params.payrollAppId) {
      whereCondition += whereCondition
        ? ` AND payroll_app_id = '${params.payrollAppId}'`
        : `payroll_app_id = '${params.payrollAppId}'`;
    }

    if (!whereCondition) {
      whereCondition = "1 = 1";
    }

    const [balaceData] =
      await this.virtualWalletBalanceRepo.sequelizeInstance.query(
        `SELECT SUM(balance) from virtual_wallet_balances WHERE ${whereCondition}`
      );
    const balanceD = <any[]>balaceData;

    return {
      balance: <number>balanceD[0].sum,
    };
  }

  async createNubanOrInternalWalletOnDev(params: any) {
    let response: any;
    if (process.env.NODE_ENV === 'production') {
      response = await this.createWalletWithNuban(params);
    } else {
      response = await this.createWallet(params);
    }

    return {
      accountNumber: response.accountNumber,
      nubanAccountNumber: response?.nubanAccountNumber ?? response.ledgerAccountNumber,
      walletId: response.walletId,
    }
  }

  async getCardOrWalletTransactionLimit(params: {walletId?: string, cardId?: string}) {
    const response: {walletLimit: TransactionLimitResponse, cardLimit: TransactionLimitResponse} = {
      walletLimit: new TransactionLimitResponse,
      cardLimit: new TransactionLimitResponse
    };
    const getLimitAndInterval = async (targetId: string) => {
      const getLimit = await this.transactionLimitRepo.findOne({
        where: {
          targetId,
        },
      });
  
      let interval: string = '', dateIssued: string = '';
  
      if (getLimit) {
        switch (getLimit.interval) {
          case TransactionLimitInterval.DAILY_TRANSACTION_LIMIT_INTERVAL:
            interval = 'Daily';
            break;
          case TransactionLimitInterval.MONTHLY_TRANSACTION_LIMIT_INTERVAL:
            interval = 'Monthly';
            break;
          case TransactionLimitInterval.WEEKLY_TRANSACTION_LIMIT_INTERVAL:
            interval = 'Weekly';
            break;
        }
      }

      if (getLimit?.type === TransactionLimitType.CARD_TRANSACTION_LIMIT) {
        const card = await this.nfcCardRepository.findOne({
          where: {
            id: targetId,
          },
        });
  
        if (card && card.walletId) {
          const time = card.dateAssigned ?? card.updatedAt ?? card.createdAt;
          if (!Number.isNaN(Number(time))) {
            const date = new Date();
            date.setTime(Number(time));
            dateIssued = date.toDateString();
          } else {
            const date = new Date(time);
            dateIssued = date.toDateString();
          }
        }
      } else {
        const time = getLimit?.createdAt ?? getLimit?.updatedAt;
        if (!Number.isNaN(Number(time))) {
          const date = new Date();
          date.setTime(Number(time));
          dateIssued = date.toDateString();
        }
      }

      return {
        interval,
        dateIssued,
        limit: getLimit?.amount ?? 0,
      }
    };

    if (params.walletId) {
      const walletLimit = await getLimitAndInterval(params.walletId);
      response.walletLimit = {
        amount: walletLimit.limit,
        interval: walletLimit.interval,
        dateIssued: walletLimit.dateIssued,
      };
    }

    if (params.cardId) {
      const cardLimit = await getLimitAndInterval(params.cardId);
      response.cardLimit = {
        amount: cardLimit.limit,
        interval: cardLimit.interval,
        dateIssued: cardLimit.dateIssued,
      };
    }

    return response;
  }

  async checkMaxDailyCumulativeDebitLimit(params: {
    wallet: WalletModel;
    txAmount: number;
  }): Promise<void> {
    console.log('kyc debit limit check:', params)

    // const kycData = await this.kycProfileService.getCurrentUserKycLevel({
    //   userId: params.wallet.ownerId,
    //   walletId: params.wallet.id,
    // })

    // if (kycData.level !== 'NONE') {
    //   if (params.txAmount > kycData.limit.MAXIMUM_TRANSFER_AND_WITHDRAWAL) {
    //     throw new AppInputException(
    //       'Maximum transfer / withdrawal limit exceeded, please upgrade wallet',
    //     );
    //   }

    //   const dailyCumulativeDebitAmount =
    //     await this.walletTxService.getTotalTransactionAmount({
    //       accountNumber: params.wallet.accountNumber,
    //       today: true,
    //     });

    //   if (dailyCumulativeDebitAmount >= kycData.limit.DAILY_CUMULATIVE_DEBIT) {
    //     throw new AppInputException(
    //       'Maxium daily cumulative limit exceeded, please upgrade wallet!!!',
    //     );
    //   }
    // }
  }

  async checkMaxDailyCumulativeCreditLimit(params: {
    accountNumber: string;
    txAmount?: number;
  }): Promise<void> {
    console.log('kyc credit limit check:', params)
    // const wallet = await this.walletRepo.findOne({
    //   where: {
    //     accountNumber: params.accountNumber,
    //   },
    // });

    // if (!wallet) {
    //   throw new AppInputException('Invalid account number');
    // }

    // const kycData = await this.kycProfileService.getCurrentUserKycLevel({
    //   userId: wallet.ownerId,
    //   walletId: wallet.id,
    // })

    // const ledgerAccount = await this.ledgerService.getAccount(
    //   wallet.dataValues.ledgerAccountNumber,
    // );
    // const currentBalance = Number(ledgerAccount.balance);

    // if (kycData.level !== 'NONE') {
    //   if (
    //     params.txAmount &&
    //     params.txAmount > kycData.limit.MAXIMUM_SINGLE_DEPOSIT
    //   ) {
    //     // TODO: set wallet PND here (reason: "MAXIMUM SINGLE DEPOSIT EXCEEDED FOR CURRENT TIER")
    //     await this.setPndOnAccount({
    //       accountNumber: wallet.accountNumber,
    //       pnd: true,
    //       // reason: 'MAXIMUM SINGLE DEPOSIT EXCEEDED FOR CURRENT TIER',
    //     });

    //     return;
    //   }

    //   if (
    //     kycData.limit.MAXIMUM_BALANCE > 0 &&
    //     currentBalance > kycData.limit.MAXIMUM_BALANCE
    //   ) {
    //     await this.setPndOnAccount({
    //       accountNumber: wallet.accountNumber,
    //       pnd: true,
    //       // reason: 'MAXIMUM BALANCE EXCEEDS CURRENT TIER LIMIT',
    //     });
    //   }
    // }
  }

  async checkKycLimitByWalletId(
    walletId: string,
    txAmount: number,
  ): Promise<void> {
    console.log(walletId, txAmount);
    // const wallet = await this.walletRepo.findOne({
    //   where: {
    //     id: walletId,
    //   },
    // });

    // if (!wallet) {
    //   throw new AppInputException('Invalid wallet');
    // }

    // await this.checkMaxDailyCumulativeDebitLimit({
    //   wallet, 
    //   txAmount,
    // });
  }

  private async listEntireAllVirtualAccountInflows(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
    status?: string;
    virtualAccountNumber?: string;
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      virtualAccountNumber: string;
    }[];
    total: number;
  }> {
    const tableName = "payed_inflow";
    let whereClause = `WHERE virtual_account_number ilike '868%' `;
    const pageSize = params.pagination ? params.pagination.pageSize : 100;
    const pageNumber = params.pagination ? params.pagination.pagenNumber : 1;
    const order =
      params.pagination && params.pagination.order === "NEWEST_FIRST"
        ? "DESC"
        : "ASC";

    if (params.status) {
      whereClause += `AND status = '${params.status}' `;
    }

    if (params.virtualAccountNumber) {
      whereClause += `AND virtual_account_number = '${params.virtualAccountNumber}' `;
    }

    const countSql = `SELECT count(*) FROM ${tableName} ` + whereClause;

    whereClause += `ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (pageNumber - 1) * pageSize
    }`;

    const sql = `SELECT * FROM ${tableName} ` + whereClause;

    console.log("SQL:", sql, "Count SQL:", countSql);

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, any>[]>res.rows;
      const countQueryResp = await this.pgClient5.query(countSql);
      const countRes = countQueryResp.rows as [{ count: string }];

      let dataList: {
        amount: string;
        createdAt: string;
        id: string;
        metaData?: string;
        provider?: string;
        status: string;
        virtualAccountNumber: string;
      }[] = [];
      const total = Number(countRes[0].count);

      dataList = rows.map((d) => {
        return {
          amount: d.amount,
          createdAt: d.created_at,
          id: d.id,
          metaData: d.meta_data,
          provider: d.provider,
          status: d.status ?? "",
          virtualAccountNumber: d.virtual_account_number,
        };
      });

      return {
        data: dataList,
        total,
      };
    } catch (e) {
      console.log("Postgres error", e);

      throw e;
    }
  }

  private async listEntireAllVirtualAccountOuflows(params: {
    pagination?: {
      order: "NEWEST_FIRST" | "OLDEST_FIRST";
      pageSize: number;
      pagenNumber: number;
    };
    status?: string;
    internalAccountNumber?: string;
  }): Promise<{
    data: {
      amount: string;
      createdAt: string;
      id: string;
      metaData?: any;
      provider?: string;
      status: string;
      internalAccountNumber: string;
    }[];
    total: number;
  }> {
    const tableName = "payed_outflow";
    let whereClause = `WHERE virtual_account_number not ilike '868%' `;
    const pageSize = params.pagination ? params.pagination.pageSize : 100;
    const pageNumber = params.pagination ? params.pagination.pagenNumber : 1;
    const order =
      params.pagination && params.pagination.order === "NEWEST_FIRST"
        ? "DESC"
        : "ASC";

    if (params.status) {
      whereClause += `AND status = '${params.status}' `;
    }

    if (params.internalAccountNumber) {
      whereClause += `AND virtual_account_number = '${params.internalAccountNumber}' `;
    }

    const countSql = `SELECT count(*) FROM ${tableName} ` + whereClause;

    whereClause += `ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (pageNumber - 1) * pageSize
    }`;

    const sql = `SELECT * FROM ${tableName} ` + whereClause;

    console.log("SQL:", sql, "Count SQL:", countSql);

    if (!this.pgClient5) {
      this.pgClient5 = new Client({
        connectionString: process.env.V2_SUPABASE_DATABASE_URL,
      });
      await this.pgClient5.connect();
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, any>[]>res.rows;
      const countQueryResp = await this.pgClient5.query(countSql);
      const countRes = countQueryResp.rows as [{ count: string }];

      let dataList: {
        amount: string;
        createdAt: string;
        id: string;
        metaData?: string;
        provider?: string;
        status: string;
        internalAccountNumber: string;
      }[] = [];
      const total = Number(countRes[0].count);

      dataList = rows.map((d) => {
        return {
          amount: d.amount,
          createdAt: d.created_at,
          id: d.id,
          metaData: d.meta_data,
          provider: d.provider,
          status: d.status ?? "",
          internalAccountNumber: d.virtual_account_number,
        };
      });

      return {
        data: dataList,
        total,
      };
    } catch (e) {
      console.log("Postgres error", e);

      throw e;
    }
  }
}
