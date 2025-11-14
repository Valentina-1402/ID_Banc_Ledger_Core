/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { WalletService } from '../../wallet.service';
import { AppInputException } from 'src/core/exceptions';
import { customAlphabet } from 'nanoid';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import {
  VIRTUAL_ACCOUNT_SESSION_TYPE,
  WalletProvider,
  WalletTransactionStatus,
} from 'src/core/types/enums';
import {
  AccountNameResolutionDto,
  AccountNameResolutionResponseDto,
  SterlingFetchTransactionPayload,
  SterlingInflowPayload,
  SterlingInflowResponse,
  SterlingListTransactionsPayload,
  SterlingTransactionItemDto,
  SterlingTransactionListResponseDto,
} from './sterling.types';
import { schoolableTransactionCallback } from 'src/core/http/http-client.service';
import axios from 'axios';
import { VirtualAccountSessionRepository } from 'src/core/database/repositories/virtual-account-session.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { DateStamp, DateUtil } from 'src/core/utils/date';
import VirtualAccountSessionModel from 'src/core/database/models/virtual-account-session.model';
import { VirtualAccountPoolRepository } from 'src/core/database/repositories/virtual-account-pool.repo';
import VirtualAccountPoolModel from 'src/core/database/models/virtual-account-pool.model';
import { VirtualAccountProfileRepository } from 'src/core/database/repositories/virtual-account-profile.repo';
import { IposPriceProfileRepository } from 'src/core/database/repositories/ipos-price-profile.repo';
import {
  POS_PAYMENT_CHANNEL,
  POS_SETTLEMENT_TYPE,
  VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY,
} from 'src/core/types/enums/pos.enums';
import IposChargeProfileModel from 'src/core/database/models/ipos-charge-profile.model';
import { PosSettlementGroupRepository } from 'src/core/database/repositories/pos-settlement-group.repo';
import { PosSettlementRepository } from 'src/core/database/repositories/pos-settlement.repo';
import VirtualAccountProfileModel from 'src/core/database/models/virtual-account-profile.model';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { PayedService } from '../payed/payed.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { VirtualAccountSettlementSetting } from 'src/core/types/models/virtual-account.representation';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import PosSettlementModel from 'src/core/database/models/pos-settlement.model';
import { StringUtil } from 'src/core/utils/string-util';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class SterlingService {
  private readonly baseUrl: string;
  constructor(
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_SESSION)
    private readonly virtualAccountSessionRepo: VirtualAccountSessionRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_POOL)
    private readonly virtualAccountPoolRepo: VirtualAccountPoolRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_ACCOUNT_PROFILE)
    private readonly virtualAccountProfileRepo: VirtualAccountProfileRepository,
    @Inject(APP_REPOSITORIES.IPOS_PRICE_PROFILE)
    private readonly iPriceProfileRepo: IposPriceProfileRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT_GROUP)
    private readonly posSettlementGroupRepo: PosSettlementGroupRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT)
    private readonly posSettlementRepo: PosSettlementRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTxRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    @Inject(forwardRef(() => PayedService))
    private readonly payedService: PayedService,
  ) {
    this.baseUrl = process.env.STERLING_PROVIDER_URL as string;
  }

  async linkWalletProvider(payload: {
    accountNumber: string;
    accountName: string;
  }): Promise<{
    providerAccountNumber: string;
    providerLinkId: string;
  }> {
    const providerAccountNumber =
      await this.generateStaticProviderAccountNumber();

    const bankName = 'Sterling Bank';
    const bankCode = '232';

    const providerAccountName = payload.accountName;
    const metaData = payload;

    const resp = await this.walletService.linkProviderToAccount({
      accountNumber: payload.accountNumber,
      providerAccountNumber,
      provider: WalletProvider.STERLING,
      providerAccountName,
      providerBankName: bankName,
      providerBankCode: bankCode,
      metaData,
    });

    return {
      providerAccountNumber,
      providerLinkId: resp.accountLinkId,
    };
  }

  async createVirtualAccountProfile(params: {
    name: string;
    organizationId?: string;
    userId?: string;
    dynamicChargeProfileId?: string;
    staticChargeProfileId?: string;
    settlementAccountSetting: VirtualAccountSettlementSetting;
  }): Promise<{
    id: string;
    secretKey: string;
  }> {
    if (!params.userId && !params.organizationId) {
      throw new AppInputException(
        'At least, one of orgId or userId is required',
      );
    }

    if (params.settlementAccountSetting.account.walletId) {
      const wallet = await this.walletRepo.findByPk(
        params.settlementAccountSetting.account.walletId,
      );

      if (!wallet) {
        throw new AppInputException('Invalid settlement account number');
      }
    }

    const user = await this.userRepo.findOne({
      where: {
        emailAddress: 'virtual-account@idbanc.com',
      },
    });

    if (!user) {
      throw new AppInputException('Account owner not found!!!');
    }

    const settlementAccount = await this.walletService.createWallet({
      ownerId: user.id,
      accountName: params.name,
      organizationId: params.organizationId ?? '',
      currency: 'NGN',
    });

    // validate charge profiles and assign
    // let iposChargeProfileDynamic: IposChargeProfileModel | undefined;
    // let iposChargeProfileStatic: IposChargeProfileModel | undefined;

    if (params.dynamicChargeProfileId) {
      const chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.dynamicChargeProfileId,
      );

      if (!chargeProfile) {
        throw new AppInputException('Invalid charge profile');
      }

      // if (chargeProfile.iposId || chargeProfile.virtualAccountProfileId) {
      //   throw new AppInputException('Charge profile already assigned');
      // }

      // iposChargeProfileDynamic = chargeProfile;
    }

    if (params.staticChargeProfileId) {
      const chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.staticChargeProfileId,
      );

      if (!chargeProfile) {
        throw new AppInputException('Invalid charge profile');
      }

      // if (chargeProfile.iposId || chargeProfile.virtualAccountProfileId) {
      //   throw new AppInputException('Charge profile already assigned');
      // }

      // iposChargeProfileStatic = chargeProfile;
    }

    // generate secrekKey here
    const secretKey = StringUtil.generateAuthApiKey(32); // this.generateSecretKey(32);
    const profile = await this.virtualAccountProfileRepo.create({
      organizationId: params.organizationId,
      userId: params.userId,
      settlementAccountNumber: settlementAccount.accountNumber,
      dynamicChargeProfileId: params.dynamicChargeProfileId,
      staticChargeProfileId: params.staticChargeProfileId,
      name: params.name,
      secretKey,
      settlementSetting: params.settlementAccountSetting,
    });

    // if (iposChargeProfileDynamic) {
    //   iposChargeProfileDynamic.virtualAccountProfileId = profile.id;
    //   await iposChargeProfileDynamic.save();
    // }

    // if (iposChargeProfileStatic) {
    //   iposChargeProfileStatic.virtualAccountProfileId = profile.id;
    //   await iposChargeProfileStatic.save();
    // }

    await this.posSettlementGroupRepo.create({
      isCurrent: true,
      isCompleted: false,
      posProfileId: profile.id,
      settlementType: POS_SETTLEMENT_TYPE.MANUAL,
      isApproved: true,
      ownerId: params.userId,
    });

    return {
      id: profile.id,
      secretKey,
    };
  }

  async updateVirtualAccountProfile(params: {
    virtualAccountProfileId: string;
    name?: string;
    dynamicChargeProfileId?: string;
    staticChargeProfileId?: string;
    settlementAccountNumber?: string;
  }): Promise<void> {
    const profile = await this.virtualAccountProfileRepo.findByPk(
      params.virtualAccountProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid profile ID');
    }

    if (params.name) {
      profile.name = params.name;
    }

    if (params.settlementAccountNumber) {
      const wallet = await this.walletRepo.findOne({
        where: {
          accountNumber: params.settlementAccountNumber,
        },
      });

      if (!wallet) {
        throw new AppInputException('Invalid settlement account number');
      }

      profile.settlementAccountNumber = params.settlementAccountNumber;
    }

    // let iposChargeProfileDynamic: IposChargeProfileModel | undefined;
    // let iposChargeProfileStatic: IposChargeProfileModel | undefined;

    if (
      params.dynamicChargeProfileId &&
      profile.dynamicChargeProfileId !== params.dynamicChargeProfileId
    ) {
      const chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.dynamicChargeProfileId,
      );

      if (!chargeProfile) {
        throw new AppInputException('Invalid charge profile');
      }

      // if (chargeProfile.iposId || chargeProfile.virtualAccountProfileId) {
      //   throw new AppInputException('Charge profile already assigned');
      // }

      // iposChargeProfileDynamic = chargeProfile;
    }

    if (
      params.staticChargeProfileId &&
      profile.staticChargeProfileId !== params.staticChargeProfileId
    ) {
      const chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.staticChargeProfileId,
      );

      if (!chargeProfile) {
        throw new AppInputException('Invalid charge profile');
      }

      // if (chargeProfile.iposId || chargeProfile.virtualAccountProfileId) {
      //   throw new AppInputException('Charge profile already assigned');
      // }

      // iposChargeProfileStatic = chargeProfile;
    }

    // if (iposChargeProfileDynamic) {
    //   iposChargeProfileDynamic.virtualAccountProfileId = profile.id;
    //   await iposChargeProfileDynamic.save();
    // }

    // if (iposChargeProfileStatic) {
    //   iposChargeProfileStatic.virtualAccountProfileId = profile.id;
    //   await iposChargeProfileStatic.save();
    // }

    await profile.save();
  }

  async generatePaymentRequest(params: {
    virtualAccountProfileId: string;
    appId?: string;
    amount?: number;
    accountName?: string;
    imediateSettlementAccountNumber?: string;
    callbackUrl?: string;
    type: 'dynamic' | 'static';
  }): Promise<{
    accountNumber: string;
    expirationTime?: number;
    sessionReference: string;
  }> {
    if (params.callbackUrl) {
      StringUtil.validateCallbackUrl(params.callbackUrl);
    }

    const profile = await this.virtualAccountProfileRepo.findByPk(
      params.virtualAccountProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid virtual account profile');
    }

    if (params.imediateSettlementAccountNumber) {
      const w = await this.walletRepo.findOne({
        where: {
          accountNumber: params.imediateSettlementAccountNumber,
        },
      });

      if (!w) {
        throw new AppInputException('Invalid Settlement account number');
      }
    }

    const accountName =
      params.accountName ?? `Sterling Checkout - ${new Date().getTime()}`;
    const dynamicAccountNumber =
      await this.generateDynamicProviderAccountNumber();

    if (params.type === 'dynamic') {
      if (!params.amount || params.amount <= 0) {
        throw new AppInputException('Invalid amount');
      }

      const expirationTime = new DateStamp(new Date().getTime())
        .addMinutes(30)
        .value()[0];

      const session = await this.virtualAccountSessionRepo.create({
        amount: params.amount,
        appId: params.appId,
        virtualAccountProfileId: params.virtualAccountProfileId,
        virtualAccountNumber: dynamicAccountNumber,
        settlementAccountNumber: params.imediateSettlementAccountNumber,
        accountName,
        expirationTime: expirationTime,
        type: VIRTUAL_ACCOUNT_SESSION_TYPE.DYNAMIC,
        callbackUrl: params.callbackUrl,
      });

      return {
        accountNumber: dynamicAccountNumber,
        expirationTime,
        sessionReference: session.id,
      };
    } else {
      const session = await this.virtualAccountSessionRepo.create({
        appId: params.appId,
        virtualAccountProfileId: params.virtualAccountProfileId,
        virtualAccountNumber: dynamicAccountNumber,
        settlementAccountNumber: params.imediateSettlementAccountNumber,
        accountName,
        type: VIRTUAL_ACCOUNT_SESSION_TYPE.STATIC,
        callbackUrl: params.callbackUrl,
      });

      return {
        accountNumber: dynamicAccountNumber,
        sessionReference: session.id,
      };
    }
  }

  async expireDynamicAccount(accountNumber: string): Promise<void> {
    const dynamicAccount = await this.virtualAccountSessionRepo.findOne({
      where: {
        virtualAccountNumber: accountNumber,
      },
    });

    if (!dynamicAccount) {
      return;
    }

    if (!dynamicAccount.expirationTime) {
      throw new AppInputException('Can not expire static virtual account');
    }

    dynamicAccount.isExpired = true;
    await dynamicAccount.save();
    await this.recycleVirtualAccount(dynamicAccount.virtualAccountNumber);
  }

  async blockStaticVirtualAccount(accountNumber: string): Promise<void> {
    const dynamicAccount = await this.virtualAccountSessionRepo.findOne({
      where: {
        virtualAccountNumber: accountNumber,
      },
    });

    if (!dynamicAccount) {
      return;
    }

    dynamicAccount.isBlocked = true;
    await dynamicAccount.save();
    await this.recycleVirtualAccount(dynamicAccount.virtualAccountNumber);
  }

  async rotateSecretKey(params: { virtualAccountProfileId: string }): Promise<{
    newKey: string;
  }> {
    const profile = await this.virtualAccountProfileRepo.findByPk(
      params.virtualAccountProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid account profile');
    }

    const newKey = StringUtil.generateAuthApiKey(32);

    profile.secretKey = newKey;
    await profile.save();

    return {
      newKey,
    };
  }

  async bulkExpirePaymentRequests(): Promise<void> {
    const currentTime = new Date().getTime();
    await this.virtualAccountSessionRepo.sequelizeInstance.query(
      `UPDATE ${VirtualAccountSessionModel.tableName} SET is_expired = 'true' WHERE expiration_time < '${currentTime}' AND is_expired = 'false'`,
    );

    await this.virtualAccountPoolRepo.sequelizeInstance.query(
      `UPDATE ${
        VirtualAccountPoolModel.tableName
      } SET is_active = 'false' WHERE is_in_use = 'false' AND created_at < '${
        currentTime + 60 * 1000
      }'`,
    );
  }

  async sterlingCallbackHandler(
    payload: SterlingInflowPayload,
  ): Promise<SterlingInflowResponse> {
    const sterlingTx = await this.getTransaction({
      sessionId: payload.SessionID,
    });

    if (!sterlingTx) {
      throw new AppInputException(
        'Could not requery transaction with given sessionId',
      );
    }

    if (sterlingTx.responseCode !== '00') {
      throw new AppInputException('Sterling transaction not successful');
    }

    // check virtual account type here
    if (this.isDynamicAccount(payload.BeneficiaryAccountNumber)) {
      return await this.handleDynamicAccountInflow(payload);
    } else {
      return await this.handleInflow(payload);
    }
  }

  async reslolveAccountName(
    params: AccountNameResolutionDto,
  ): Promise<AccountNameResolutionResponseDto> {
    try {
      let accountName = '';

      if (this.isDynamicAccount(params.AccountNumber)) {
        const dynamicAccount = await this.virtualAccountSessionRepo.findOne({
          where: {
            virtualAccountNumber: params.AccountNumber,
          },
          order: [['createdAt', 'DESC']],
        });

        if (!dynamicAccount) {
          throw new AppInputException('Invalid dynamic account');
        }

        if (dynamicAccount.isUsed && dynamicAccount.expirationTime) {
          throw new AppInputException('Account already used');
        }

        if (dynamicAccount.isExpired) {
          throw new AppInputException('Dynamic account expired');
        }

        if (
          dynamicAccount.expirationTime &&
          new Date().getTime() >= Number(dynamicAccount.expirationTime)
        ) {
          throw new AppInputException('Dynamic account already expired');
        }

        if (dynamicAccount.isBlocked) {
          throw new AppInputException('Dynamic account blocked');
        }

        accountName = dynamicAccount.accountName;
      } else {
        const wallet = await this.walletService.getUserAccountByProvider(
          params.AccountNumber,
        );
        accountName = wallet.accountName ?? '';
      }

      return {
        SessionID: params.SessionID,
        DestinationInstitutionCode: params.DestinationInstitutionCode,
        ChannelCode: params.ChannelCode,
        AccountNumber: params.AccountNumber,
        AccountName: accountName ?? '',
        BankVerificationNumber: '0000000000',
        KYCLevel: '1',
        ResponseCode: '00',
      };
    } catch (e) {
      console.log(e);

      return {
        SessionID: params.SessionID,
        DestinationInstitutionCode: params.DestinationInstitutionCode,
        ChannelCode: params.ChannelCode,
        AccountNumber: params.AccountNumber,
        AccountName: '',
        BankVerificationNumber: '-',
        KYCLevel: '-',
        ResponseCode: '04',
      };
    }
  }

  async getTransaction(params: {
    sessionId: string;
  }): Promise<SterlingTransactionItemDto | undefined> {
    const resp = await this.httpRequest<
      SterlingFetchTransactionPayload,
      SterlingTransactionListResponseDto
    >('/FetchTransactionStatus', {
      data: {
        SessionID: params.sessionId,
      },
    });

    return resp.content[0];
  }

  async listTransactions(
    params: SterlingListTransactionsPayload,
  ): Promise<SterlingTransactionListResponseDto> {
    const resp = await this.httpRequest<
      SterlingListTransactionsPayload,
      SterlingTransactionListResponseDto
    >('/FetchPreviousTransactionsStatus', {
      data: params,
    });

    return resp;
  }

  async requerySession(params: { sessionId: string }): Promise<any> {
    const virtualAccountSession = await this.virtualAccountSessionRepo.findByPk(
      params.sessionId,
    );

    if (!virtualAccountSession) {
      throw new AppInputException('Invalid virtual account session ID');
    }

    if (virtualAccountSession.isUsed && virtualAccountSession.inflowMetaData) {
      return virtualAccountSession.inflowMetaData;
    }
  }

  private async handleInflow(
    payload: SterlingInflowPayload,
  ): Promise<SterlingInflowResponse> {
    const providerAccountNumber = payload.BeneficiaryAccountNumber;
    const amount = payload.Amount;

    if (!amount || isNaN(Number(amount))) {
      throw new AppInputException('Invalid amount');
    }

    if (
      !payload.internalMetaData ||
      !payload.internalMetaData.supabaseReference
    ) {
      throw new AppInputException('Supabase reference required');
    }

    const funded = await this.walletService.handleInflow({
      providerAccountNumber,
      amount: Number(amount),
      memo: 'Account funded',
      payload,
      provider: 'sterling',
    });

    if (funded.success) {
      try {
        const userAccount = await this.walletService.getUserAccountByProvider(
          providerAccountNumber,
        );

        const transactionPayload: any = {
          accountNumber: userAccount.accountNumber,
          amount: Number(amount),
          payload,
          type: 'inflow',
          reference: payload.internalMetaData.supabaseReference,
          status: 'success',
        };

        await schoolableTransactionCallback(transactionPayload);

        return {
          ...payload,
          ResponseCode: '00',
        };
      } catch (e) {
        console.log(e);
      }
    }

    throw new AppInputException('Unable to handle inflow');
  }

  private async handleDynamicAccountInflow(
    payload: SterlingInflowPayload,
  ): Promise<SterlingInflowResponse> {
    const providerAccountNumber = payload.BeneficiaryAccountNumber;
    const amountStr = payload.Amount;
    const amount = Number(amountStr);

    if (!amountStr || isNaN(amount)) {
      throw new AppInputException('Invalid amount');
    }

    if (
      !payload.internalMetaData ||
      !payload.internalMetaData.supabaseReference
    ) {
      throw new AppInputException('Supabase reference required');
    }

    const dynamicAccountStatus = await this.getDynamicAccountStatus(
      providerAccountNumber,
    );

    if (!dynamicAccountStatus.isValid) {
      throw new AppInputException(dynamicAccountStatus.message ?? '');
    }

    if (!dynamicAccountStatus.dynamicAccount) {
      throw new AppInputException('Unable to retrieve account');
    }

    if (
      dynamicAccountStatus.dynamicAccount.amount &&
      dynamicAccountStatus.dynamicAccount.amount !== amount
    ) {
      // TODO: send money back
      // const resp = await this.payedService.initiateExternalBankTransfer({
      //   toExternalAccountNumber: '',
      //   fromWalletAccountNumber: '',
      //   amount,
      //   accountName: payload.OriginatorAccountName,
      //   bankCode: '',
      //   bankName: '',

      // });
      throw new AppInputException('Invalid amount');
    }

    const vProfile = await this.virtualAccountProfileRepo.findByPk(
      dynamicAccountStatus.dynamicAccount.virtualAccountProfileId,
    );

    if (!vProfile) {
      throw new AppInputException('Invalid virtual account profile');
    }

    // Get current settlement Group
    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: vProfile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    // TODO: handle charges here...
    const serviceChargeRevenueWallet =
      await this.walletService.getUserAccountByTag(
        'ipos_service_charge_revenue',
      );

    if (!serviceChargeRevenueWallet) {
      throw new AppInputException('schoolable service charge wallet not found');
    }
    const chargeInfo = await this.getCharge({
      virtualAccountProfileModel: vProfile,
      amount,
      channel: POS_PAYMENT_CHANNEL.NUBAN_INFLOW,
    });

    const funded = await this.walletService.handleDynamicAccountInflow({
      virtualAccountProfileId: vProfile.id,
      virtualAccountNumber: providerAccountNumber,
      settlementAccountNumber: vProfile.settlementAccountNumber,
      settlementGroupId: currentSettlementGroup.id,
      accountName: dynamicAccountStatus.dynamicAccount.accountName,
      imediateSettlementAccountNumber:
        dynamicAccountStatus.dynamicAccount.settlementAccountNumber,
      amount: Number(amount),
      memo: 'Account funded',
      payload,
    });

    if (funded.success) {
      try {
        await this.walletService.walletToWalletTransfer({
          toAccountNumber: serviceChargeRevenueWallet.accountNumber,
          fromAccountNumber: chargeInfo.chargeAccount
            ? chargeInfo.chargeAccount.accountNumber
            : vProfile.settlementAccountNumber,
          amount: chargeInfo.chargeAmount,
          memo: `Service charge Virtual account transaction: ${providerAccountNumber}`,
          clientRef: funded.txRef,
        });

        dynamicAccountStatus.dynamicAccount.isUsed = true;
        dynamicAccountStatus.dynamicAccount.inflowMetaData = payload;
        dynamicAccountStatus.dynamicAccount.settlementMetaData = funded;
        dynamicAccountStatus.dynamicAccount.changed('inflowMetaData', true);
        dynamicAccountStatus.dynamicAccount.changed('settlementMetaData', true);
        await dynamicAccountStatus.dynamicAccount.save();

        // const userAccount = await this.walletService.getUserAccount(
        //   providerAccountNumber,
        // );

        // Send callback if available
        if (dynamicAccountStatus.dynamicAccount.callbackUrl) {
          await this.sendCallback({
            payload: {
              inflowPayload: payload,
              accountNumber:
                dynamicAccountStatus.dynamicAccount.settlementAccountNumber,
              virtualAccountNumber: providerAccountNumber,
              sessionReference: dynamicAccountStatus.dynamicAccount.id,
            },
            url: dynamicAccountStatus.dynamicAccount.callbackUrl,
          });
        }

        const transactionPayload: any = {
          // accountNumber: userAccount.accountNumber,
          accountNumber: '0000000000',
          amount: Number(amount),
          payload,
          type: 'inflow',
          reference: payload.internalMetaData.supabaseReference,
          status: 'success',
        };

        await schoolableTransactionCallback(transactionPayload);

        return {
          ...payload,
          ResponseCode: '00',
        };
      } catch (e) {
        console.log(e);
      }
    }

    throw new AppInputException('Unable to handle inflow');
  }

  async settleVirtualAccountTransactions(params: {
    settlementFrequency: VIRTUAL_ACCOUNT_SETTLEMENT_FREQUENCY;
  }): Promise<void> {
    let vProfiles: VirtualAccountProfileModel[] = [];
    const pageNumber = 1;
    const limit = 100;
    do {
      vProfiles = await this.virtualAccountProfileRepo.findAll({
        where: {
          'settlementSetting.frequency': params.settlementFrequency,
        },
        offset: (pageNumber - 1) * limit,
        limit,
      });

      for (const vProfile of vProfiles) {
        const settlementGroup = await this.posSettlementGroupRepo.findOne({
          where: {
            posProfileId: vProfile.id,
            isCurrent: true,
          },
        });
        if (!settlementGroup) {
          continue;
        }
        const { transactionsCount, totalAmount } = await this.aggregateInflows({
          settlementGroupId: settlementGroup.id,
          virtualAccountProfileId: vProfile.id,
        });

        if (transactionsCount < 1) {
          continue;
        }

        if (vProfile.settlementSetting.shouldSettleInternally) {
          if (!vProfile.settlementSetting.account.walletId) continue;

          const internalSettlementAccount =
            await this.walletService.getUserAccountById(
              vProfile.settlementSetting.account.walletId,
            );

          const settlementModel = await this.posSettlementRepo.create({
            settlementGroupId: settlementGroup.id,
            period: DateUtil.computeSettlementPeriod(
              params.settlementFrequency,
            ),
            amount: totalAmount,
            transactionsCount: transactionsCount,
            terminalId: vProfile.id,
            label: 'virtual_account',
          });
          const posSettlementTag = `${vProfile.id}_${settlementGroup.id}_${settlementModel.id}`;

          await this.walletService.walletToWalletTransfer({
            toAccountNumber: internalSettlementAccount.accountNumber,
            fromAccountNumber: vProfile.settlementAccountNumber,
            amount: totalAmount,
            memo: `Virtual Account Settlement for -- ${vProfile.name}`,
            ownerId: internalSettlementAccount.ownerId,
            organizationId: internalSettlementAccount.organizationId,
            posSettlementTag,
          });
        } else {
          if (!vProfile.settlementSetting.account.externalAccount) continue;

          const settlementAccount =
            vProfile.settlementSetting.account.externalAccount;
          const settlementModel = await this.posSettlementRepo.create({
            settlementGroupId: settlementGroup.id,
            period: DateUtil.computeSettlementPeriod(
              params.settlementFrequency,
            ),
            amount: totalAmount,
            transactionsCount: transactionsCount,
            // ownerId: params.profile.ownerId,
            terminalId: vProfile.id,
            label: 'virtual_account',
          });
          const posSettlementTag = `${vProfile.id}_${settlementGroup.id}_${settlementModel.id}`;
          await this.payedService.initiateExternalBankTransfer({
            amount: totalAmount,
            fromWalletAccountNumber: vProfile.settlementAccountNumber,
            accountName: settlementAccount.accountName,
            toExternalAccountNumber: settlementAccount.accountNumber,
            bankCode: settlementAccount.bankCode,
            bankName: settlementAccount.bankName,
            organizationId: vProfile.organizationId,
            memo: `Virtual Account Settlement for -- ${vProfile.name}`,
            // ownerId: vProfile.ownerId,
            posSettlementTag,
          });
          // create a new settlement group
          settlementGroup.isCurrent = false;
          settlementGroup.isCompleted = true;
          await settlementGroup.save();
          await this.posSettlementGroupRepo.create({
            isCurrent: true,
            isCompleted: false,
            posProfileId: vProfile.id,
            settlementType: POS_SETTLEMENT_TYPE.MANUAL,
            isApproved: true,
          });
        }
      }
    } while (vProfiles.length === limit);
  }

  async listVirtualAccountSettlements(params: {
    query: PaginationQueryDto;
    virtualAccountProfileId?: string;
  }) {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    let filter = {};

    if (params.virtualAccountProfileId) {
      filter = {
        terminalId: params.virtualAccountProfileId,
        label: 'virtual_account',
      };
    } else {
      filter = {
        label: 'virtual_account',
      };
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const resp = await this.listSettlements({
      queryInput: mergedInput,
    });

    return resp;
  }

  private async generateStaticProviderAccountNumber(): Promise<string> {
    return this.generateProviderAccountNumber({
      isDynamic: false,
    });
  }

  private async generateDynamicProviderAccountNumber(): Promise<string> {
    return this.generateProviderAccountNumber({
      isDynamic: true,
    });
  }

  private async generateProviderAccountNumber(params: {
    isDynamic: boolean;
  }): Promise<string> {
    const accountLen = 7; // the overrall account number length is still 10; only that it's 7 here because of the prefix (len 3)

    if (params.isDynamic) {
      const n = await this.virtualAccountPoolRepo.count({});
      // const shouldReuse = Math.floor(Math.random() * 10000) % 2 === 0;
      const shouldReuse = n > 500000;

      if (shouldReuse) {
        const acct = await this.virtualAccountPoolRepo.findOne({
          where: {
            isActive: false,
            isInUse: false,
          },
        });

        if (acct) {
          return acct.virtualAccountNumber;
        }
      }

      const prefix: string = process.env.STERLING_DYNAMIC_ACCOUNT_PREFIX ?? '';
      if (prefix.length !== 3) {
        throw new AppInputException('Wallet Prefix must have length 2');
      }

      if (isNaN(Number(prefix))) {
        throw new AppInputException('Wallet Prefix must be a number');
      }

      const accountNumberGenerator = customAlphabet('0123456789', accountLen);
      const accountNumberGen = accountNumberGenerator();
      const accountNumber = `${prefix}` + accountNumberGen;

      const acct = await this.virtualAccountPoolRepo.findOne({
        where: {
          virtualAccountNumber: accountNumber,
        },
      });

      if (acct) {
        return await this.generateProviderAccountNumber(params);
      }

      await this.virtualAccountPoolRepo.create({
        virtualAccountNumber: accountNumber,
        isActive: true,
        isInUse: false,
      });

      return accountNumber;
    } else {
      const prefix: string = process.env.STERLING_STATIC_ACCOUNT_PREFIX ?? '';
      if (prefix.length !== 3) {
        throw new AppInputException('Wallet Prefix must have length 2');
      }

      if (isNaN(Number(prefix))) {
        throw new AppInputException('Wallet Prefix must be a number');
      }

      const accountNumberGenerator = customAlphabet('0123456789', accountLen);
      const accountNumberGen = accountNumberGenerator();
      const accountNumber = `${prefix}` + accountNumberGen;
      const acct = await this.walletProviderRepo.findOne({
        where: {
          providerAccountNumber: accountNumber,
        },
      });

      if (acct) {
        return await this.generateProviderAccountNumber(params);
      }

      return accountNumber;
    }
  }

  private isDynamicAccount(accountNumber: string): boolean {
    const dynamicAccountPrefix =
      process.env.STERLING_DYNAMIC_ACCOUNT_PREFIX ?? '';

    if (accountNumber.length !== 10) {
      throw new AppInputException('Invalid provider account number');
    }

    if (dynamicAccountPrefix.length !== 3) {
      throw new AppInputException('Invalid account prefix');
    }

    const acctPrefix = accountNumber.substring(0, 3);
    return acctPrefix === dynamicAccountPrefix;
  }

  private async getDynamicAccountStatus(accountNumber: string): Promise<{
    isValid: boolean;
    dynamicAccount?: VirtualAccountSessionModel;
    message?: string;
  }> {
    if (!this.isDynamicAccount(accountNumber)) {
      return {
        isValid: false,
        message: 'Not a dynamic account',
      };
    }
    const dynamicAccount = await this.virtualAccountSessionRepo.findOne({
      where: {
        virtualAccountNumber: accountNumber,
      },
      order: [['createdAt', 'DESC']],
    });

    if (!dynamicAccount) {
      return {
        isValid: false,
        message: 'Invalid dynamic account',
      };
    }

    if (
      dynamicAccount.type === VIRTUAL_ACCOUNT_SESSION_TYPE.DYNAMIC &&
      dynamicAccount.isUsed
    ) {
      return {
        isValid: false,
        message: 'Account already used',
      };
    }

    if (
      dynamicAccount.type === VIRTUAL_ACCOUNT_SESSION_TYPE.DYNAMIC &&
      dynamicAccount.isExpired
    ) {
      return {
        isValid: false,
        message: 'Dynamic account expired',
      };
    }

    if (
      dynamicAccount.expirationTime &&
      new Date().getTime() >= Number(dynamicAccount.expirationTime)
    ) {
      return {
        isValid: false,
        message: 'Dynamic account already expired',
      };
    }

    return {
      isValid: true,
      dynamicAccount,
    };
  }

  async getCharge(params: {
    virtualAccountProfileModel: VirtualAccountProfileModel;
    channel: POS_PAYMENT_CHANNEL;
    amount: number;
  }): Promise<{
    profile: IposChargeProfileModel;
    chargeAccount?: {
      walletId: string;
      accountNumber: string;
    };
    chargeAmount: number;
  }> {
    // const chargeProfile = await this.iPriceProfileRepo.findOne({
    //   where: {
    //     virtualAccountProfileId: params.virtualAccountProfileId,
    //   },
    // });
    let chargeProfile: IposChargeProfileModel | null;
    if (params.virtualAccountProfileModel.dynamicChargeProfileId) {
      chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.virtualAccountProfileModel.dynamicChargeProfileId,
      );
    } else if (params.virtualAccountProfileModel.staticChargeProfileId) {
      chargeProfile = await this.iPriceProfileRepo.findByPk(
        params.virtualAccountProfileModel.staticChargeProfileId ?? '',
      );
    } else {
      // TODO: use default profile
      throw new AppInputException('No default charge profile found');
    }

    if (!chargeProfile) {
      // TODO: use default profile instead of throwing error
      throw new AppInputException('Invalid charge Profile ID');
    }

    let chargeAmount = 0;
    const channels = chargeProfile.channels;

    if (!channels) {
      throw new AppInputException('Invalid Charge channels');
    }

    if (channels[params.channel]) {
      const chn = channels[params.channel];
      if (chn.flatFee) {
        chargeAmount = chn.flatFee;
      } else if (chn.percentFee) {
        const percentAmount = Math.round(
          chn.percentFee.percent * params.amount * 0.01,
        );

        if (percentAmount < chn.percentFee.minimum) {
          chargeAmount = chn.percentFee.minimum;
        }
        if (percentAmount > chn.percentFee.maximum) {
          chargeAmount = chn.percentFee.maximum;
        } else {
          chargeAmount = percentAmount;
        }
      }
    } else {
      // TODO: use default profile here
    }

    const resp: {
      profile: IposChargeProfileModel;
      chargeAccount?: {
        walletId: string;
        accountNumber: string;
      };
      chargeAmount: number;
    } = {
      profile: chargeProfile,
      chargeAmount,
    };

    if (chargeProfile.chargeWalletId) {
      const wallet = await this.walletRepo.findByPk(
        chargeProfile.chargeWalletId,
      );

      if (!wallet) {
        throw new AppInputException('Invalid wallet');
      }

      resp.chargeAccount = {
        walletId: chargeProfile.chargeWalletId,
        accountNumber: wallet.accountNumber,
      };
    }

    return resp;
  }

  private async recycleVirtualAccount(
    virtualAccountNumber: string,
  ): Promise<void> {
    const poolAccount = await this.virtualAccountPoolRepo.findOne({
      where: {
        virtualAccountNumber: virtualAccountNumber,
      },
    });

    if (!poolAccount) {
      throw new AppInputException('No pool account found');
    }

    poolAccount.isActive = false;
    poolAccount.isInUse = false;
    await poolAccount.save();
  }

  private async aggregateInflows(params: {
    settlementGroupId: string;
    virtualAccountProfileId: string;
  }): Promise<{
    totalAmount: number;
    transactionsCount: number;
  }> {
    const transactions = await this.walletTxRepo.findAll({
      where: {
        clientRef: {
          $like: `${params.virtualAccountProfileId}__%__${params.settlementGroupId}`,
        },
        status: WalletTransactionStatus.SUCCESSFUL,
      },
    });

    let totalAmount = 0;
    for (const tx of transactions) {
      totalAmount += Math.abs(Number(tx.amount));
    }

    return {
      totalAmount,
      transactionsCount: transactions.length,
    };
  }

  private async listSettlements(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosSettlementModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posSettlementRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posSettlementRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  private async sendCallback(params: {
    url: string;
    payload: any;
  }): Promise<any> {
    try {
      const resp = await axios({
        method: RequestMethods.POST,
        url: `${params.url}`,
        data: params.payload,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return resp.data;
    } catch (e) {
      console.log(e);
      return {
        error: e,
      };
    }
  }

  private async httpRequest<T, K>(
    url: string,
    {
      method = RequestMethods.POST,
      data,
    }: {
      method?: RequestMethods;
      data?: T;
    },
  ): Promise<K> {
    try {
      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          //   Authorization: `Bearer ${this.token2}`,
        },
      });

      // console.log(resp.data);

      return resp.data;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
