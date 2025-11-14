import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import TransactionLimitModel from 'src/core/database/models/transaction-limit.model';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { TransactionLimitRepository } from 'src/core/database/repositories/transaction-limit.repo';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AppException, AppInputException } from 'src/core/exceptions';
import { WalletTransactionStatus } from 'src/core/types/enums';
// import { POS_TRANSACTION_STATUS } from 'src/core/types/enums/pos.enums';
import {
  TransactionLimitInterval,
  TransactionLimitType,
} from 'src/core/types/enums/transaction-limit.enum';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';

@Injectable()
export class TransactionLimitService {
  constructor(
    @Inject(APP_REPOSITORIES.TRANSACTION_LIMIT)
    private readonly transactionLimitRepo: TransactionLimitRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepo: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    private eventEmitter: EventEmitter2,
  ) {}

  async setTransactionLimit(params: {
    amount: number;
    interval: TransactionLimitInterval;
    targetId: string;
    type: TransactionLimitType;
    applyCardLimitToWallet?: boolean;
  }): Promise<TransactionLimitModel> {
    // const resp = await this.setTransactionLim({
    //   ...params,
    // });
    let resp: TransactionLimitModel | null = null;

    if (
      params.type === TransactionLimitType.CARD_TRANSACTION_LIMIT
    ) {
      const card = await this.nfcCardRepo.findOne({
        where: {
          [Op.or]: [
            {
              id: params.targetId,
            },
            {
              pan: params.targetId,
            },
          ],
        },
      });

      if (!card) throw new AppInputException('Unrecognized card!');

      if (params.applyCardLimitToWallet) {
        if (!card.walletId) throw new AppInputException('Card has no wallet!');

        resp = await this.setTransactionLim({
          amount: params.amount,
          interval: params.interval,
          targetId: card.walletId,
          type: TransactionLimitType.WALLET_TRANSACTION_LIMIT,
        });
      } else {
        resp = await this.setTransactionLim({
          amount: params.amount,
          interval: params.interval,
          targetId: card.id,
          type: TransactionLimitType.CARD_TRANSACTION_LIMIT,
        });
      }
    }

    if (params.type === TransactionLimitType.WALLET_TRANSACTION_LIMIT) {
      const wallet = await this.walletRepo.findOne({
        where: {
          id: params.targetId,
        },
      });

      if (!wallet) throw new AppException('Wallet not found!');

      resp = await this.setTransactionLim({
        amount: params.amount,
        interval: params.interval,
        targetId: wallet.id,
        type: TransactionLimitType.WALLET_TRANSACTION_LIMIT,
      });
    }

    if (resp === null) {
      resp = await this.setTransactionLim({
          ...params,
      });
    }

    return resp;
  }

  private async setTransactionLim(params: {
    amount: number;
    interval: TransactionLimitInterval;
    targetId: string;
    type: TransactionLimitType;
  }): Promise<TransactionLimitModel> {
    let targetId = params.targetId;
    let card;
    let wallet;

    if (params.type === TransactionLimitType.CARD_TRANSACTION_LIMIT) {
      card = await this.nfcCardRepo.findOne({
        where: {
          [Op.or]: [
            {
              id: params.targetId,
            },
            {
              pan: params.targetId,
            },
          ],
        },
      });

      if (!card) {
        throw new AppInputException('Unrecognized card!');
      }
      targetId = card.id;
    } else if (params.type === TransactionLimitType.WALLET_TRANSACTION_LIMIT) {
      wallet = await this.walletRepo.findOne({
        where: {
          [Op.or]: [
            {
              id: params.targetId,
            },
            {
              accountNumber: params.targetId,
            },
          ],
        },
      });

      if (!wallet) {
        throw new AppInputException('Unrecognized wallet!');
      }
      targetId = wallet.id;
    }

    const existingTxLimit = await this.transactionLimitRepo.findOne({
      where: {
        targetId,
      },
    });
    let transactionLimit: TransactionLimitModel | undefined;

    if (existingTxLimit) {
      existingTxLimit.interval = params.interval;
      existingTxLimit.type = params.type;
      existingTxLimit.targetId = targetId;
      existingTxLimit.amount = params.amount;

      await existingTxLimit.save();
      transactionLimit = existingTxLimit;
    } else {
      transactionLimit = await this.transactionLimitRepo.create({
        amount: params.amount,
        interval: params.interval,
        targetId,
        type: params.type,
      });

      //   const busOutBoxmessage = new BusOutboxMessage({
      //     data: new TransactionLimitCreatedEvent({
      //       amount: new FlexibleDecimal(
      //         params.amount,
      //         NUMERICAL_PRECISION,
      //       ).toString(),
      //       cardMaskedPan: card?.pan,
      //       createdAt: transactionLimit.createdAt,
      //       id: transactionLimit.id,
      //       interval: TransactionLimitInterval[transactionLimit.interval],
      //       type: TransactionLimitType[transactionLimit.type],
      //       updatedAt: transactionLimit.updatedAt,
      //       walletId: wallet?.id,
      //     }),
      //   });

      //   em.persist([transactionLimit, busOutBoxmessage]);
    }

    if (wallet) {
      if (wallet.accountName.includes('Little -')) {
        this.eventEmitter.emit('little.wallet.limit', {
          action: 'changed',
          walletId: wallet.id,
          accountName: wallet.accountName,
          amount: params.amount,
        });
      }
    }

    return transactionLimit;
  }

  async listTransactionLimits(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<TransactionLimitModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.transactionLimitRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.transactionLimitRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }

    // if (params.queryInput.filterWithJoin) {
    //   return await this.transactionLimitRepo
    //     .query({
    //       filter: params.queryInput.filterWithJoin.filter,
    //       pageNumber: params.queryInput.pageNumber,
    //       pageSize: params.queryInput.pageSize,
    //       order: params.queryInput.order,
    //     })
    //     .join(params.queryInput.filterWithJoin.joins)
    //     .execute();
    // } else {
    //   return await this.transactionLimitRepo.query({}).execute();
    // }
  }

  async exceedsTransactionLimit(params: {
    amount: number;
    cardId?: string;
    walletId?: string;
    memo?: string;
  }): Promise<{
    card: boolean;
    wallet: boolean;
  }> {
    if (!params.cardId && !params.walletId) {
      throw new AppInputException(
        'At least one of card or wallet ID must be set!',
      );
    }

    const exemptedMemos = ['Little child card payment - nfc_card_replacement', 'Little child card payment - nfc_card_new', 'Little child card payment - id_card_replacement', 'Little child card payment - id_card_new']

    if(params.memo && exemptedMemos.includes(params.memo)) {
      return {
        card: false,
        wallet: false,
      }
    }

    const result = {
      card: await this.isTransactionLimitExceeded({
        amount: params.amount,
        targetId: params.cardId,
        type: TransactionLimitType.CARD_TRANSACTION_LIMIT,
      }),
      wallet: await this.isTransactionLimitExceeded({
        amount: params.amount,
        targetId: params.walletId,
        type: TransactionLimitType.WALLET_TRANSACTION_LIMIT,
      }),
    };

    return result;
  }

  async getPercentTransactionLimit(params: {
    percentage: number;
    targetId: string;
  }): Promise<number> {
    if (params.percentage < 0 || params.percentage > 100) {
      throw new AppInputException('Invalid Limit Percentage');
    }

    const transactionLimit = await this.transactionLimitRepo.findOne({
      where: {
        targetId: params.targetId,
      },
    });

    if (!transactionLimit) {
      return 0;
    }

    let limitAmount = Number(transactionLimit.amount);

    if (
      transactionLimit.interval ===
      TransactionLimitInterval.WEEKLY_TRANSACTION_LIMIT_INTERVAL
    ) {
      limitAmount = Math.round(limitAmount / 7);
    }

    if (
      transactionLimit.interval ===
      TransactionLimitInterval.MONTHLY_TRANSACTION_LIMIT_INTERVAL
    ) {
      limitAmount = Math.round(limitAmount / 30);
    }

    const percentAmount = (params.percentage * limitAmount) / 100;

    return percentAmount;
  }

  async getTransactionLimit(params: {
    targetId?: string;
    type: TransactionLimitType;
  }): Promise<TransactionLimitModel | undefined> {
    const transactionLimit = await this.transactionLimitRepo.findOne({
      where: {
        targetId: params.targetId,
        type: params.type,
      },
    });

    if (transactionLimit) return transactionLimit;
  }

  private getFirstDayOfWeek(
    dateObject: Date,
    firstDayOfWeekIndex: number,
  ): Date {
    const dayOfWeek = dateObject.getDay(),
      firstDayOfWeek = new Date(dateObject),
      diff =
        dayOfWeek >= firstDayOfWeekIndex
          ? dayOfWeek - firstDayOfWeekIndex
          : 6 - dayOfWeek;

    firstDayOfWeek.setDate(dateObject.getDate() - diff);
    firstDayOfWeek.setHours(0, 0, 0, 0);

    return firstDayOfWeek;
  }

  private getFirstDayOfMonth(): Date {
    const date = new Date();

    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private async isTransactionLimitExceeded(params: {
    amount: number;
    targetId?: string;
    type: TransactionLimitType;
  }): Promise<boolean> {
    if (!params.targetId) {
      return false;
    }

    const transactionLimit = await this.transactionLimitRepo.findOne({
      where: {
        targetId: params.targetId,
        type: params.type,
      },
    });

    if (!transactionLimit) {
      return false;
    }

    let amount = params.amount;

    if (amount < 0) {
      amount = amount * -1;
    }

    if (amount > transactionLimit.amount) {
      return true;
    }

    let startTime = new Date();

    switch (transactionLimit.interval) {
      case TransactionLimitInterval.DAILY_TRANSACTION_LIMIT_INTERVAL: {
        startTime.setUTCHours(0, 0, 0, 0);

        break;
      }
      case TransactionLimitInterval.WEEKLY_TRANSACTION_LIMIT_INTERVAL: {
        startTime = this.getFirstDayOfWeek(new Date(), 1);

        break;
      }
      case TransactionLimitInterval.MONTHLY_TRANSACTION_LIMIT_INTERVAL: {
        startTime = this.getFirstDayOfMonth();
        break;
      }
      default: {
        throw new AppException('Invalid Interval!');
      }
    }

    const targetFilter = {
      [Op.and]: [
        {
          createdAt: {
            [Op.gte]: startTime.getTime().toString(),
          },
        },
        {
          createdAt: {
            [Op.lte]: new Date().getTime().toString(),
          },
        },
      ],
    };
    let totalAmount = 0;

    if (params.type === TransactionLimitType.CARD_TRANSACTION_LIMIT) {
      const card = await this.nfcCardRepo.findOne({
        where: {
          [Op.or]: [
            {
              id: params.targetId,
            },
            {
              pan: params.targetId,
            },
          ],
        },
      });

      if (!card) {
        return false;
      }

      if (!card.walletId) {
        return false;
      }

      const wallet = await this.walletRepo.findByPk(card.walletId);

      if (!wallet) {
        return false;
      }

      // const posTransactions = await this.posTransactionRepo.findAll({
      //   where: {
      //     ...targetFilter,
      //     cardPan: card.pan,
      //     status: POS_TRANSACTION_STATUS.SUCCESSFUL,
      //   },
      // });

      const walletTransactions = await this.walletTransactionRepo.findAll({
        where: {
          ...targetFilter,
          status: WalletTransactionStatus.SUCCESSFUL,
          [Op.or]: [
            {
              fromAccountNumber: wallet.accountNumber,
            },
            {
              toAccountNumber: wallet.accountNumber,
            },
          ],
        },
      });

      totalAmount =
        amount +
        walletTransactions.reduce((total, walletTransaction) => {
          let walletTxAmount = Math.abs(walletTransaction.amount);

          if (walletTxAmount < 0) {
            walletTxAmount = walletTxAmount * -1;
          }

          return total + walletTxAmount;
        }, 0);
    } else if (params.type === TransactionLimitType.WALLET_TRANSACTION_LIMIT) {
      const wallet = await this.walletRepo.findOne({
        where: {
          [Op.or]: [
            {
              id: params.targetId,
            },
            {
              accountNumber: params.targetId,
            },
          ],
        },
      });

      if (!wallet) {
        return false;
      }

      const walletTransactions = await this.walletTransactionRepo.findAll({
        where: {
          ...targetFilter,
          status: WalletTransactionStatus.SUCCESSFUL,
          [Op.or]: [
            {
              fromAccountNumber: wallet.accountNumber,
            },
            {
              toAccountNumber: wallet.accountNumber,
            },
          ],
        },
      });

      totalAmount =
        amount +
        walletTransactions.reduce((total, walletTransaction) => {
          let walletTxAmount = Math.abs(walletTransaction.amount);

          if (walletTxAmount < 0) {
            walletTxAmount = walletTxAmount * -1;
          }

          return total + walletTxAmount;
        }, 0);
    }

    if (totalAmount > transactionLimit.amount) {
      return true;
    }

    return false;
  }
}
