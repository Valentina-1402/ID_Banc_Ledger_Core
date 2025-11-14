import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import IposPriceProfileModel from 'src/core/database/models/ipos-charge-profile.model';
import { IposPriceProfileRepository } from 'src/core/database/repositories/ipos-price-profile.repo';
import { IposTerminalRepository } from 'src/core/database/repositories/ipos-terminal.repo';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from 'src/core/types/enums';
import { WalletService } from 'src/domain/wallet/wallet.service';
import {
  IPOS_SETTLEMENT_FREQUENCY,
  POS_PAYMENT_CHANNEL,
  POS_SETTLEMENT_TYPE,
  POS_TRANSACTION_STATUS,
} from 'src/core/types/enums/pos.enums';
import { PosSettlementGroupRepository } from 'src/core/database/repositories/pos-settlement-group.repo';
import { PosSettlementRepository } from 'src/core/database/repositories/pos-settlement.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import IposTerminalModel from 'src/core/database/models/ipos-terminal.model';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import PosSettlementModel from 'src/core/database/models/pos-settlement.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import * as crypto from 'crypto';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { IposPosTransactionEvent } from 'src/core/events/payed-pos/IposPosTransactionEvent.event';
import {
  IposSettlementSettingDto,
  PosFailedInflowCallbackPayload,
  PosFundsInflowCallbackPayload,
} from './ipos.types';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { PosCallbackRepository } from 'src/core/database/repositories/pos-callback.repo';
import { DateUtil } from 'src/core/utils/date';

@Injectable()
export class IposUtilService {
  constructor(
    @Inject(APP_REPOSITORIES.IPOS_TERMINAL)
    private readonly iPosTerminalRepo: IposTerminalRepository,
    @Inject(APP_REPOSITORIES.IPOS_PRICE_PROFILE)
    private readonly iPriceProfileRepo: IposPriceProfileRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTxRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT_GROUP)
    private readonly posSettlementGroupRepo: PosSettlementGroupRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT)
    private readonly posSettlementRepo: PosSettlementRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_CALLBACK)
    private readonly posCallbackRepo: PosCallbackRepository,

    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    @Inject(forwardRef(() => PayedService))
    private readonly payedService: PayedService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    private readonly walletTxService: WalletTransactionService,
  ) {}

  async handleNubanInflow(params: {
    accountNumber: string;
    amount: number;
    walletTransactionId: string;
    walletTransactionRef: string;
  }): Promise<{
    success: boolean;
    message?: string;
  }> {
    const walletTx = await this.walletTxRepo.findByPk(
      params.walletTransactionId,
    );
    if (!walletTx) {
      return {
        message: 'Invalid wallet transaction ID',
        success: false,
      };
    }

    const iposTerminal = await this.iPosTerminalRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
        // channel: POS_PAYMENT_CHANNEL.NUBAN_INFLOW,
      },
    });

    if (!iposTerminal) {
      return {
        message: 'Invalid Ipos terminal',
        success: false,
      };
    }

    if (!iposTerminal.accountNumber) {
      return {
        message: 'Ipos account not found',
        success: false,
      };
    }

    // Get current settlement Group
    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: iposTerminal.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    walletTx.paymentMethod = PaymentMethod.POS_NUBAN_INFLOW;
    walletTx.clientRef = `${new Date().getTime()}_pos_${
      iposTerminal.terminalId
    }_${currentSettlementGroup.id}`;
    await walletTx.save();

    const serviceChargeRevenueWallet =
      await this.walletService.getUserAccountByTag(
        'ipos_service_charge_revenue',
      );

    if (!serviceChargeRevenueWallet) {
      return {
        message: 'schoolable service charge wallet not found',
        success: false,
      };
    }

    const chargeInfo = await this.getCharge({
      chargeProfileId: iposTerminal.chargeProfileId,
      amount: params.amount,
      channel: POS_PAYMENT_CHANNEL.NUBAN_INFLOW,
    });

    const chargeAmount = chargeInfo.chargeAmount;
    const charge = await this.walletService.walletToWalletTransfer({
      toAccountNumber: serviceChargeRevenueWallet.accountNumber,
      fromAccountNumber: chargeInfo.profile.chargeWalletId
        ? chargeInfo.profile.chargeWalletId
        : iposTerminal.accountNumber,
      amount: chargeAmount,
      memo: `Service charge ${POS_PAYMENT_CHANNEL.NUBAN_INFLOW} transaction`,
      clientRef: params.walletTransactionRef,
    });

    if (charge.successful) {
      return {
        success: true,
      };
    } else {
      return {
        message: 'Unable to charge inflow',
        success: false,
      };
    }

    // return {
    //   message: 'Ipos account not found',
    //   success: false,
    // };
  }

  async handlePosInflow(params: any): Promise<{
    success: boolean;
    message?: string;
  }> {
    let terminalId = '';
    let amount = 0;
    let isFailed = false;

    if (!params.PayedProfileID) {
      const payload = params as PosFailedInflowCallbackPayload;
      terminalId = payload.TerminalID;
      amount = Number(payload.Amount);
      isFailed = true;
    } else {
      const payload = params as PosFundsInflowCallbackPayload;
      terminalId = payload.PaymentTerminalID;
      amount = Number(payload.Amount);
      isFailed = false;
    }

    const iposTerminal = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: terminalId,
      },
    });

    if (!iposTerminal) {
      throw new AppInputException('Invalid Ipos terminal');
    }

    if (!iposTerminal.accountNumber) {
      throw new AppInputException('Ipos account not found');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: iposTerminal.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    const callback = await this.posCallbackRepo.create({
      paymentProcessorName: 'payed_pos',
      payload: params,
    });

    const posWallet = await this.walletService.getUserAccount(
      iposTerminal.accountNumber,
    );

    const posTx = await this.posTransactionRepo.create({
      callbackId: callback.id,
      posTerminalId: iposTerminal.terminalId,
      settlementGroupId: currentSettlementGroup.id,
      amount: amount,
      status: POS_TRANSACTION_STATUS.PENDING,
      walletId: posWallet.walletId,
      cardPan: params.cardPan,
      posProfileId: iposTerminal.id,
      transactionVerified: true,
      metaData: params,
    });

    // fund wallet here
    const walletRepTx = await this.walletTxService.createWalletTransaction({
      amount: amount,
      toAccountNumber: iposTerminal.nubanAccountNumber,
      memo: `POS INFLOW`,
      paymentMethod: PaymentMethod.POS,
      type: WalletTransactionType.EXTERNAL,
      customerName: posWallet.accountName ?? '',
      status: WalletTransactionStatus.PENDING,
      ownerId: posWallet.ownerId,
      organizationId: posWallet.organizationId,
      callbackMetaData: params.payload,
    });
    const walletTx = await this.walletTxRepo.findByPk(walletRepTx.id);

    if (!walletTx) {
      throw new AppInputException('Invalid transaction ID');
    }

    if (isFailed) {
      posTx.status = POS_TRANSACTION_STATUS.FAILED;
      walletTx.status = WalletTransactionStatus.FAILED;
      await posTx.save();
      await walletTx.save();
      return {
        success: false,
        message: 'Transaction failed',
      };
    }

    const funded = await this.walletService.fundWallet({
      accountNumber: posWallet.accountNumber,
      amount: amount,
      memo: `POS INFLOW`,
      transactionId: walletTx.id,
      shortTxRef: walletTx.shortTxRef,
    });

    const serviceChargeRevenueWallet =
      await this.walletService.getUserAccountByTag(
        'ipos_service_charge_revenue',
      );

    if (!serviceChargeRevenueWallet) {
      throw new AppInputException('schoolable service charge wallet not found');
    }

    const chargeInfo = await this.getCharge({
      chargeProfileId: iposTerminal.chargeProfileId,
      amount: params.amount,
      channel: POS_PAYMENT_CHANNEL.DEBIT_CARD,
    });

    const chargeAmount = chargeInfo.chargeAmount;

    const charge = await this.walletService.walletToWalletTransfer({
      toAccountNumber: serviceChargeRevenueWallet.accountNumber,
      fromAccountNumber: chargeInfo.profile.chargeWalletId
        ? chargeInfo.profile.chargeWalletId
        : iposTerminal.accountNumber,
      amount: chargeAmount,
      memo:
        params.memo ??
        `Service charge ${params.channel} transaction: ${params.cardPan}`,
      clientRef: walletTx.shortTxRef,
    });

    if (funded && charge.successful) {
      posTx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
      walletTx.status = WalletTransactionStatus.SUCCESSFUL;
    } else {
      posTx.status = POS_TRANSACTION_STATUS.FAILED;
      walletTx.status = WalletTransactionStatus.FAILED;
      await posTx.save();
      await walletTx.save();
      throw new AppInputException('Transaction failed');
    }

    await posTx.save();
    await walletTx.save();

    return {
      success: true,
    };
  }

  async getCharge(params: {
    chargeProfileId?: string;
    channel: POS_PAYMENT_CHANNEL;
    amount: number;
  }): Promise<{
    profile: IposPriceProfileModel;
    chargeAmount: number;
  }> {
    if (!params.chargeProfileId) {
      // TODO: use default charge profile
      throw new AppInputException('No default charge profile found');
    }

    const chargeProfile = await this.iPriceProfileRepo.findByPk(
      params.chargeProfileId,
    );

    if (!chargeProfile) {
      // TODO: use default profile instead of throwing error
      throw new AppInputException(
        'No charge Profile found for the given channel',
      );
    }

    let chargeAmount = 0;
    const channels = chargeProfile.channels;

    if (channels && channels[params.channel]) {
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

    return {
      profile: chargeProfile,
      chargeAmount,
    };
  }

  async settleIposTransactions(params: {
    settlementFrequency: IPOS_SETTLEMENT_FREQUENCY;
  }): Promise<void> {
    let iposTerminals: IposTerminalModel[] = [];
    const pageNumber = 1;
    const limit = 100;
    do {
      iposTerminals = await this.iPosTerminalRepo.findAll({
        where: {
          settlementFrequency: params.settlementFrequency,
        },
        offset: (pageNumber - 1) * limit,
        limit,
      });
      for (const iposTerminal of iposTerminals) {
        if (!iposTerminal.accountNumber) continue;
        const wallet = await this.walletService.getUserAccount(
          iposTerminal.accountNumber,
        );
        if (Number(wallet.balance) < 10) {
          console.log('Amount too small');
          return;
        }

        const settlementGroup = await this.posSettlementGroupRepo.findOne({
          where: {
            posProfileId: iposTerminal.id,
            isCurrent: true,
          },
        });
        if (!settlementGroup) {
          continue;
        }
        const { transactionsCount, totalAmount } = await this.aggregateInflows({
          settlementGroupId: settlementGroup.id,
          terminalId: iposTerminal.terminalId,
        });

        if (transactionsCount < 1) {
          continue;
        }

        const settlementModel = await this.posSettlementRepo.create({
          settlementGroupId: settlementGroup.id,
          period: DateUtil.computeSettlementPeriod(params.settlementFrequency),
          amount: totalAmount,
          transactionsCount: transactionsCount,
          // ownerId: params.profile.ownerId,
          terminalId: iposTerminal.terminalId,
          label: 'ipos_app',
        });
        const posSettlementTag = `${iposTerminal.id}_${settlementGroup.id}_${settlementModel.id}`;

        const settlementSetting = <IposSettlementSettingDto>(
          iposTerminal.externalSettlementAccount
        );

        if (settlementSetting.shouldSettleInternally) {
          const walletId = settlementSetting.settlementWalletId;

          if (!walletId) {
            continue;
          }

          const internalSettlementAccount =
            await this.walletService.getUserAccountById(walletId);

          await this.walletService.walletToWalletTransfer({
            toAccountNumber: internalSettlementAccount.accountNumber,
            fromAccountNumber: iposTerminal.accountNumber,
            amount: totalAmount,
            memo: `IPOS Settlement for -- ${iposTerminal.name}`,
            ownerId: internalSettlementAccount.ownerId,
            organizationId: internalSettlementAccount.organizationId,
          });
        } else {
          const settlementAccount = settlementSetting.externalAccount;
          if (!settlementAccount) {
            continue;
          }

          await this.payedService.initiateExternalBankTransfer({
            amount: totalAmount,
            fromWalletAccountNumber: wallet.accountNumber,
            accountName: settlementAccount.accountName,
            toExternalAccountNumber: settlementAccount.accountNumber,
            bankCode: settlementAccount.bankCode,
            bankName: settlementAccount.bankName,
            organizationId: wallet.organizationId,
            memo: `IPOS Settlement for -- ${iposTerminal.name}`,
            ownerId: wallet.ownerId,
            posSettlementTag,
          });
        }

        // create a new settlement group
        settlementGroup.isCurrent = false;
        settlementGroup.isCompleted = true;
        await settlementGroup.save();
        await this.posSettlementGroupRepo.create({
          isCurrent: true,
          isCompleted: false,
          posProfileId: iposTerminal.id,
          settlementType: POS_SETTLEMENT_TYPE.MANUAL,
          isApproved: true,
        });
      }
    } while (iposTerminals.length === limit);
  }

  async listSettlements(params: {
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

  async sendWebhook(params: {
    payload: IposPosTransactionEvent;
  }): Promise<void> {
    const strPayload = JSON.stringify(params.payload);
    const secret = process.env.PAYED_WEBHOOK_SECRET ?? '-----';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(strPayload)
      .digest('hex');

    const evt = new IposPosTransactionEvent({
      ...params.payload,
      hash,
    });
    // await this.svixEventBusServcie.publish(evt, 'payed');
    await this.svixEventBusServcie.publishByApp({
      appId: 'ipos_app',
      organizationId: '35978af3-e6d0-4d37-9a69-8048a1f9bec5',
      event: evt,
    });
  }

  private async aggregateInflows(params: {
    settlementGroupId: string;
    terminalId: string;
  }): Promise<{
    totalAmount: number;
    transactionsCount: number;
  }> {
    const transactions = await this.walletTxRepo.findAll({
      where: {
        clientRef: {
          $like: `%_pos_${params.terminalId}_${params.settlementGroupId}`,
        },
        status: WalletTransactionStatus.SUCCESSFUL,
      },
    });
    const posTransactions = await this.posTransactionRepo.findAll({
      where: {
        settlementGroupId: params.settlementGroupId,
        status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        transactionVerified: true,
      },
    });

    let totalAmount = 0;
    for (const tx of transactions) {
      totalAmount += Math.abs(Number(tx.amount));
    }

    for (const tx of posTransactions) {
      totalAmount += Math.abs(Number(tx.amount));
    }

    return {
      totalAmount,
      transactionsCount: transactions.length + transactions.length,
    };
  }
}
