import { Inject, Injectable, Logger } from '@nestjs/common';
import { Op, Transaction } from 'sequelize';
import { IGetQueries, PaginationService } from '../../../core/utils/pagination';
import BlockMetaModel from '../../../core/database/models/block-meta.model';
import JournalModel from '../../../core/database/models/journal.model';
import { AppException, AppInputException } from '../../../core/exceptions';
import {
  AccountBlockStatus,
  BlockkSearchStatus,
  JournalType,
  TransactionStatus,
} from '../../../core/types/enums';
import { DateUtil } from '../../../core/utils/date';
import { AccountService } from '../account/account.service';
import {
  IAccount,
  IAccountBlock,
  IAccountStatementItem,
  IJournal,
  TransactionInput,
  TransactionResponse,
} from '../interfaces';
import { TransactionQueueService } from './scheduler/transaction-queue.service';
import { LegderTransactionRepresentation } from '../../../core/types/models/wallet.representation';
import { APP_REPOSITORIES } from 'src/core/constants';
import { sequelizeFactory } from 'src/core/database/util';
import { TransactionRepository } from 'src/core/database/repositories/transaction.repo';
import { BlockMetaRepository } from 'src/core/database/repositories/block-meta.repo';
import { AccountBlockRepository } from 'src/core/database/repositories/account-block.repo';
import { JournalRepository } from 'src/core/database/repositories/journal.repo';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';

@Injectable()
export class TransactionService {
  logger: Logger = new Logger('Transaction Service');
  private sequelize = sequelizeFactory();

  constructor(
    private readonly accountService: AccountService,
    private readonly txQ: TransactionQueueService,
    private readonly journalPaginationService: PaginationService<JournalModel>,
    @Inject(APP_REPOSITORIES.ACCOUNT_BLOCK)
    private readonly accountBlockRepo: AccountBlockRepository,
    @Inject(APP_REPOSITORIES.JOURNAL)
    private readonly journalRepo: JournalRepository,
    @Inject(APP_REPOSITORIES.BLOCK_META)
    private readonly blockMetaRepo: BlockMetaRepository,
    @Inject(APP_REPOSITORIES.TRANSACTION)
    private readonly transactionRepo: TransactionRepository,
  ) {}

  async createTransaction(
    params: TransactionInput,
  ): Promise<TransactionResponse> {
    const result = await this.sequelize.transaction(
      async (sequelTransaction) => {
        const resp = await this.postAtomicTransaction({
          txInput: params
        }, sequelTransaction);

        return resp;
      },
    );

    return result;
  }

  async createP2pTransaction(
    params: {
      toInfo: TransactionInput,
      fromInfo: TransactionInput,
      lienReference?: string
    },
  ): Promise<TransactionResponse[]> {
    const result = await this.sequelize.transaction(
      async (sequelTransaction) => {
        const fromResp = await this.postAtomicTransaction({
          txInput: params.fromInfo,
          lienReference: params.lienReference
        }, sequelTransaction);
        const toResp = await this.postAtomicTransaction({
          txInput: params.toInfo,
        }, sequelTransaction);

        return [fromResp, toResp];
      },
    );

    return result;
  }

  async findTransactionBlockContaining(
    transactionDate: string,
    accountId: string,
  ): Promise<{
    block?: IAccountBlock;
    status: BlockkSearchStatus;
  }> {
    const leftBlock = await this.accountBlockRepo.findOne({
      where: {
        accountId,
        createdAt: {
          [Op.lte]: transactionDate,
        },
      },
      order: [['createdAt', 'DESC']],
    });

    const rightBlock = await this.accountBlockRepo.findOne({
      where: {
        createdAt: {
          [Op.gte]: transactionDate,
        },
      },
      order: [['createdAt', 'ASC']],
    });

    if (
      rightBlock &&
      leftBlock &&
      rightBlock.dataValues.id === leftBlock.dataValues.id
    ) {
      this.logger.debug(`Found Block ${rightBlock.dataValues.id}`);
      return {
        block: rightBlock.dataValues,
        status: BlockkSearchStatus.WITHIN_BLOCK,
      };
    }

    if (
      rightBlock &&
      leftBlock &&
      rightBlock.dataValues.id !== leftBlock.dataValues.id
    ) {
      this.logger.debug('No match found.... Returning RIGHT Block');
      this.logger.debug(
        `Right: ${rightBlock.dataValues.id}, Left: ${leftBlock.dataValues.id}.... Returning RIGHT Block`,
      );
      return {
        block: rightBlock.dataValues,
        status: BlockkSearchStatus.NOT_IN_ANY_BLOCK,
      };
      // throw new AppException('Invalid Block found');
    }

    if (rightBlock) {
      return {
        status: BlockkSearchStatus.RIGHT_ONLY,
      };
    }

    if (leftBlock) {
      return {
        status: BlockkSearchStatus.LEFT_ONLY,
      };
    }

    throw new AppException('Block Not ');
  }

  async findTransactionBlocks(params: {
    accountId: string;
    startDate: string;
    endDate: string;
  }): Promise<IAccountBlock[]> {
    const listOfMetaInfo: BlockMetaModel[] = [];
    const accountBlockIds: string[] = [];
    let startBlock: IAccountBlock | undefined;
    let endBlock: IAccountBlock | undefined;
    const accountBlocks: IAccountBlock[] = [];

    if (params.startDate === params.endDate) {
      const startBlk = await this.findTransactionBlockContaining(
        params.startDate,
        params.accountId,
      );

      if (startBlk.block) {
        return [startBlk.block];
      }

      if (startBlk.status === BlockkSearchStatus.LEFT_ONLY) {
        this.logger.debug('Finding Last Active block');
        const startBlk = await this.accountBlockRepo.findOne({
          where: {
            accountId: params.accountId,
            isCurrentBlock: true,
            status: AccountBlockStatus.OPEN,
          },
          order: [['createdAt', 'DESC']],
        });

        this.logger.debug(`${startBlk ? startBlk.dataValues.id : ''}`);

        if (!startBlk) {
          throw new AppException('Invlid block');
        }

        return [startBlk.dataValues];
      }
    } else {
      const resp1 = await this.findTransactionBlockContaining(
        params.startDate,
        params.accountId,
      );

      const resp2 = await this.findTransactionBlockContaining(
        params.endDate,
        params.accountId,
      );

      startBlock = resp1.block;
      endBlock = resp2.block;

      const middleBlocks = await this.blockMetaRepo.findAll({
        where: {
          accountId: params.accountId,
          [Op.and]: [
            {
              openingDate: {
                [Op.gt]: params.startDate,
              },
            },
            {
              closingDate: {
                [Op.lt]: params.endDate,
              },
            },
          ],
        },
        order: [['createdAt', 'ASC']],
      });

      listOfMetaInfo.push(...middleBlocks);
    }

    for (const metaInfo of listOfMetaInfo) {
      const tx = await this.transactionRepo.findOne({
        where: {
          id: metaInfo.dataValues.transitionTxId,
        },
        include: JournalModel,
      });

      if (!tx) continue;

      const journals = tx.dataValues.journals;

      if (journals.length !== 2) {
        throw new AppException('Invalid Transition transaction Journal list');
      }

      if (
        journals[0].dataValues.type !== JournalType.DEBIT &&
        journals[1].dataValues.type !== JournalType.DEBIT
      ) {
        throw new AppException(
          'Transition transaction journal must contain a debit and a credit entry',
        );
      }

      if (journals[0].dataValues.type === JournalType.DEBIT)
        accountBlockIds.push(journals[0].dataValues.blockId);
      else accountBlockIds.push(journals[1].dataValues.blockId);
    }

    const accountBlks = await this.accountBlockRepo.findAll({
      where: {
        id: {
          [Op.in]: accountBlockIds,
        },
      },
      order: [['createdAt', 'ASC']],
    });

    if (startBlock) accountBlocks.push(startBlock);

    accountBlocks.push(...accountBlks.map((block) => block.dataValues));

    if (endBlock) accountBlocks.push(endBlock);

    return accountBlocks;
  }

  async computeBalanceInTransactionBlock(params: {
    blockId: string;
    stopDate: string;
  }): Promise<number> {
    const block = await this.accountBlockRepo.findOne({
      where: {
        id: params.blockId,
      },
      include: {
        model: JournalModel,
        order: [['createdAt', 'ASC']],
      },
    });

    if (!block || !block.dataValues.journalEntries.length) {
      this.logger.debug('No Journals');
      return 0;
    }

    const journals = block.dataValues.journalEntries;

    if (params.stopDate < journals[0].dataValues.createdAt) {
      return 0;
    }

    let balance = journals[0].dataValues.amount;
    let startIndex = 1;
    let n = journals.length - 1;

    if (block.dataValues.status === AccountBlockStatus.OPEN) {
      startIndex = 0;
      n = journals.length;
      balance = 0;
    }

    for (let i = startIndex; i < n; i++) {
      if (journals[i].dataValues.createdAt > params.stopDate) {
        return balance;
      }

      if (journals[i].dataValues.type === JournalType.DEBIT) {
        balance -= journals[i].dataValues.amount;
      } else {
        balance += journals[i].dataValues.amount;
      }
    }

    return balance;
  }

  async getOpeningBalance(params: { blockId: string }): Promise<number> {
    const journal = await this.journalRepo.findOne({
      where: {
        blockId: params.blockId,
      },
    });

    if (!journal) {
      return 0;
    }

    return journal.dataValues.amount;
  }

  async getJournalEntries(blockId: string): Promise<IJournal[]> {
    const journals = await this.journalRepo.findAll({
      where: {
        blockId: blockId,
      },
    });

    return journals.map((j) => j.dataValues);
  }

  async accountBalanceAsAt(
    transactionDate: string,
    accountId: string,
  ): Promise<number> {
    const transactionBlocks = await this.findTransactionBlocks({
      accountId: accountId,
      startDate: transactionDate,
      endDate: transactionDate,
    });

    if (!transactionBlocks.length) {
      throw new AppInputException(
        'No account balance for the specified date!!!',
      );
    }

    // console.log(transactionBlocks);

    const balance = await this.computeBalanceInTransactionBlock({
      blockId: transactionBlocks[transactionBlocks.length - 1].id,
      stopDate: transactionDate,
    });

    return balance;
  }

  async accountBalanceAtEndOfDay(
    transactionDate: string,
    accountId: string,
  ): Promise<number> {
    return await this.accountBalanceAsAt(
      DateUtil.endOfDay(transactionDate).toString(),
      accountId,
    );
  }

  async computeAccountStatements(params: {
    journalEntries: IJournal[];
    openingBalance: number;
    stopDate?: string;
  }): Promise<{
    statements: IAccountStatementItem[];
    closingBalance: number;
  }> {
    const statements: IAccountStatementItem[] = [];
    let balance = params.openingBalance;

    for (let i = 1; i < params.journalEntries.length - 1; i++) {
      const entry = params.journalEntries[i];
      if (params.stopDate && entry.createdAt > params.stopDate) break;

      if (entry.type === JournalType.DEBIT) balance -= entry.amount;
      else balance += entry.amount;

      statements.push({
        amount: entry.amount,
        type: entry.type,
        balance: balance,
        date: new Date(Number(entry.createdAt)).toISOString(),
      });
    }

    return {
      statements,
      closingBalance: balance,
    };
  }

  async computeAccountStatementsBetween(
    startDate: string,
    endDate: string,
    accountId: string,
  ): Promise<IAccountStatementItem[]> {
    const statements: IAccountStatementItem[] = [];
    const transactionBlocks = await this.findTransactionBlocks({
      accountId,
      startDate: startDate,
      endDate: endDate,
    });

    if (!transactionBlocks.length) {
      return [];
    }

    let balance = await this.computeBalanceInTransactionBlock({
      blockId: transactionBlocks[0].id,
      stopDate: startDate,
    });

    const openingBalance = await this.getOpeningBalance({
      blockId: transactionBlocks[0].id,
    });

    const openingStatements = await this.computeAccountStatements({
      journalEntries: await this.getJournalEntries(transactionBlocks[0].id),
      openingBalance,
      stopDate: startDate,
    });

    statements.push(...openingStatements.statements);

    const m = transactionBlocks.length;

    for (let i = 1; i < m - 1; i++) {
      const journalEntries = await this.getJournalEntries(
        transactionBlocks[i].id,
      );

      const { statements: newStatements, closingBalance: newBalance } =
        await this.computeAccountStatements({
          journalEntries,
          openingBalance: balance,
        });

      balance = newBalance;
      statements.push(...newStatements);
    }

    const entries = await this.getJournalEntries(transactionBlocks[m - 1].id);
    const { statements: newStatements } = await this.computeAccountStatements({
      journalEntries: entries,
      openingBalance: balance,
      stopDate: endDate,
    });

    statements.push(...newStatements);

    return statements;
  }

  async createQueuedTransaction(
    txRequest: TransactionInput,
  ): Promise<TransactionResponse> {
    return new Promise((resolve, reject) => {
      this.txQ.schedule({
        txRequest,
        onReady: async (txRequest) => {
          try {
            const resp = await this.createTransaction(txRequest);
            resolve(resp);
          } catch (e) {
            reject(e);
          }
        },
      });
    });
  }

  async createQueuedP2pTransaction(
    params: {
      fromTxRequest: TransactionInput;
      toTxRequest: TransactionInput;
      lienReference?: string;
    }
  ): Promise<TransactionResponse[]> {
    return new Promise((resolve, reject) => {
      this.txQ.schedule({
        txRequest: params.fromTxRequest,
        onReady: async (txRequest) => {
          try {
            const resp = await this.createP2pTransaction({
              toInfo: params.toTxRequest,
              fromInfo: txRequest,
              lienReference: params.lienReference,
            });
            resolve(resp);
          } catch (e) {
            reject(e);
          }
        },
      });
    });
  }

  async listWalletTransactionsByAccount(params: {
    accountNumber: string;
  }): Promise<
    {
      amount: number;
      type: JournalType;
      memo?: string;
      createdAt: string;
    }[]
  > {
    // TODO: implement pagination
    const journals = await this.journalRepo.findAll({
      where: {
        accountNumber: params.accountNumber,
        [Op.and]: [
          {
            memo: {
              [Op.ne]: 'opening-balance-credit',
            },
          },
          {
            memo: {
              [Op.ne]: 'opening-balance-debit',
            },
          },
        ],
      },
    });

    return journals.map((j) => {
      return {
        amount: j.dataValues.amount,
        type: j.dataValues.type,
        memo: j.dataValues.memo,
        createdAt: new Date(Number(j.dataValues.createdAt)).toString(),
      };
    });
  }

  async listWalletTransactions(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
      accountNumber?: string;
    },
  ): Promise<{
    data: LegderTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    const whereFilter: {
      ownerId?: string;
      organizationId?: string;
      accountNumber?: string;
    } = {};

    if (params.ownerId) {
      whereFilter.ownerId = params.ownerId;
    }

    if (params.organizationId) {
      whereFilter.organizationId = params.organizationId;
    }

    if (params.accountNumber) {
      whereFilter.accountNumber = params.accountNumber;
    }

    const response = await this.journalPaginationService.paginate({
      model: JournalModel,
      where: whereFilter,
      pagination: queryFilter,
    });

    return {
      data: response.data.map((j) => {
        return {
          id: j.dataValues.id,
          amount: j.dataValues.amount,
          type: j.dataValues.type,
          createdAt: new Date(Number(j.dataValues.createdAt)).toString(),
        };
      }),
      page: response.page,
      total: response.total,
      totalRecords: response.totalRecords,
    };
  }

  async listLedgerTransactions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<JournalModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.journalRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.journalRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async getWalletTransactionById(
    transactionId: string,
  ): Promise<LegderTransactionRepresentation> {
    const journalEntry = await this.journalRepo.findOne({
      where: {
        id: transactionId,
      },
    });

    if (!journalEntry) {
      throw new AppInputException('Invalid Transaction ID!!!');
    }

    return {
      id: journalEntry.dataValues.id,
      amount: journalEntry.dataValues.amount,
      type: journalEntry.dataValues.type,
      memo: journalEntry.dataValues.memo,
      createdAt: new Date(Number(journalEntry.dataValues.createdAt)).toString(),
    };
  }

  private async spawnNewAccountBlock(
    account: IAccount,
    dbTransaction: Transaction,
  ): Promise<IAccount> {
    const oldBlockId = account.currentActiveBlockId;

    account = await this.accountService.initializeNewBlock(
      {
        accountNumber: account.accountNumber,
      },
      dbTransaction,
    );

    if (account.currentActiveBlockId === oldBlockId) {
      return account;
    }

    const transitionTransaction = await this.transactionRepo.create(
      {
        status: TransactionStatus.APPROVED,
      },
      {
        transaction: dbTransaction,
      },
    );

    await this.postTransactionToBlock(
      {
        entry: {
          amount: Math.abs(account.balance),
          type: account.balance >= 0 ? JournalType.CREDIT : JournalType.DEBIT,
          memo:
            account.balance >= 0
              ? 'opening-balance-credit'
              : 'opening-balance-debit',
        },
        transactionId: transitionTransaction.dataValues.id,
        blockId: account.currentActiveBlockId,
        accountNumber: account.accountNumber,
      },
      dbTransaction,
    );

    await this.postTransactionToBlock(
      {
        entry: {
          amount: Math.abs(account.balance),
          type: account.balance >= 0 ? JournalType.DEBIT : JournalType.CREDIT,
          memo:
            account.balance >= 0
              ? 'closing-balance-debit'
              : 'closing-balance-credit',
        },
        transactionId: transitionTransaction.dataValues.id,
        blockId: oldBlockId,
        accountNumber: account.accountNumber,
      },
      dbTransaction,
    );

    const oldBlock = await this.accountBlockRepo.findOne({
      where: {
        id: oldBlockId,
      },
    });

    this.logger.debug(
      `Previouse BlockTransactionsCount: ${oldBlock?.dataValues.transactionsCount}`,
    );

    await this.blockMetaRepo.create(
      {
        accountId: account.id,
        blockTxLimit: oldBlock?.dataValues.blockSize + 1,
        transitionTxId: transitionTransaction.dataValues.id,
        openingDate: oldBlock?.createdAt,
        closingDate: new Date().getTime().toString(),
      },
      {
        transaction: dbTransaction,
      },
    );

    return account;
  }

  private async postTransaction(
    params: {
      entry: {
        amount: number;
        type: JournalType;
        memo?: string;
        ownerId?: string;
        organizationId?: string;
      };
      account: IAccount;
      transactionId: string;
    },
    dbTransaction: Transaction,
  ): Promise<void> {
    const block = await this.accountBlockRepo.findOne({
      where: {
        id: params.account.currentActiveBlockId,
      },
      transaction: dbTransaction,
    });

    if (!block) {
      throw new AppException('Invalid block');
    }

    let account: IAccount = params.account;

    if (
      Number(block.dataValues.transactionsCount) >=
      Number(block.dataValues.blockSize)
    ) {
      this.logger.debug(`Transaction block full ${block.dataValues}`);
      account = await this.spawnNewAccountBlock(params.account, dbTransaction);
    }

    await this.postTransactionToBlock(
      {
        entry: params.entry,
        blockId: account.currentActiveBlockId,
        transactionId: params.transactionId,
        accountNumber: params.account.accountNumber,
      },
      dbTransaction,
    );
  }

  private async postTransactionToBlock(
    params: {
      entry: {
        amount: number;
        type: JournalType;
        memo?: string;
        ownerId?: string;
        organizationId?: string;
      };
      blockId: string;
      transactionId: string;
      accountNumber?: string;
    },
    dbTransaction: Transaction,
  ): Promise<void> {
    const block = await this.accountBlockRepo.findOne({
      where: {
        id: params.blockId,
      },
      transaction: dbTransaction,
    });

    const journalEntry = this.journalRepo.build({
      amount: Math.abs(params.entry.amount),
      type: params.entry.type,
      blockId: params.blockId,
      transactionId: params.transactionId,
      name: params.blockId,
      accountNumber: params.accountNumber,
      memo: params.entry.memo,
      ownerId: params.entry.ownerId,
      organizationId: params.entry.organizationId,
    });

    block?.set({
      transactionsCount: block.dataValues.transactionsCount + 1,
    });

    await block?.save({ transaction: dbTransaction });
    await journalEntry.save({ transaction: dbTransaction });
  }

  private async postAtomicTransaction(params: {
    txInput: TransactionInput,
    lienReference?: string;
  }, sequelizeTransaction: Transaction): Promise<TransactionResponse> { 
    let sumOfCredits = 0;
    let sumOfDebit = 0;

    for (const entry of params.txInput.entries) {
      if (entry.type === JournalType.CREDIT) {
        sumOfCredits += entry.amount;
      } else {
        sumOfDebit -= entry.amount;
      }
    }

    if (sumOfCredits !== Math.abs(sumOfDebit)) {
      throw new AppInputException('Invalid Transaction Amounts');
    }

    const transaction = await this.transactionRepo.create(
      {
        status: TransactionStatus.PENDING,
      },
      {
        transaction: sequelizeTransaction,
      },
    );

    const responseEntries: {
      accountNumber: string;
      amount: number;
      type: JournalType;
      balance: number;
    }[] = [];

    for (const entry of params.txInput.entries) {
      const account = await this.accountService.getAccount({
        accountNumber: entry.accountNumber,
      });

      if (entry.type === JournalType.DEBIT) {
        const totalBalance = params.lienReference ? account.balance : account.balance - account.lienBalance;

        if(account.label === 'A1' && totalBalance < 0) {
          throw new AppInputException(`Total balance on account ${entry.accountNumber} cannot be negative`)
        }

        if (account.label === 'A1' && totalBalance < entry.amount) {
          throw new AppInputException(
            `Insufficient fund on account ${entry.accountNumber}`,
          );
        }

        if (params.lienReference) {
          await this.accountService.debitLien({
            lienReference: params.lienReference,
            amount: entry.amount
          }, sequelizeTransaction);
        }
        
      }

      await this.postTransaction(
        {
          entry, 
          account,
          transactionId: transaction.dataValues.id,
        },
        sequelizeTransaction,
      );

      responseEntries.push({
        ...entry,
        balance:
          entry.type === JournalType.CREDIT
            ? account.balance + entry.amount
            : account.balance - entry.amount,
      });
    }

    await transaction.update({
      status: TransactionStatus.APPROVED,
    });

    return {
      entries: responseEntries,
      status: TransactionStatus.APPROVED,
      transactionId: transaction.dataValues.id,
    };
  }
}
