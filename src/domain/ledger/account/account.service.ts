import { Inject, Injectable, Logger } from '@nestjs/common';
import { AppInputException } from '../../../core/exceptions';
import {
  JournalType,
  LedgerAccountStatus,
  LedgerAccountType,
  LedgerBook,
  LedgerLienStatus,
} from '../../../core/types/enums';
import { CoaService } from '../coa/coa.service';
import { AccountBlockStatus } from '../../../core/types/enums';
import {
  IAccount,
  ILedgerAccountDetails,
  LedgerAccountStatusInfo,
} from '../interfaces';
import { v4 as uuidv4 } from 'uuid';
import { customAlphabet } from 'nanoid';
import { Transaction } from 'sequelize';
import { AccountBlockRepository } from 'src/core/database/repositories/account-block.repo';
import { JournalRepository } from 'src/core/database/repositories/journal.repo';
import { LedgerAccountRepository } from 'src/core/database/repositories/ledger-account.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { LedgerLienRepository } from 'src/core/database/repositories/ledger-lien.repo';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import LedgerLienModel from 'src/core/database/models/ledger-lien.model';

@Injectable()
export class AccountService {
  logger: Logger = new Logger('Account Service');
  constructor(
    private readonly chartOfAccountService: CoaService,
    @Inject(APP_REPOSITORIES.ACCOUNT_BLOCK)
    private readonly accountBlockRepo: AccountBlockRepository,
    @Inject(APP_REPOSITORIES.JOURNAL)
    private readonly journalRepo: JournalRepository,
    @Inject(APP_REPOSITORIES.LEDGER_ACCOUNT)
    private readonly ledgerAccountRepo: LedgerAccountRepository,
    @Inject(APP_REPOSITORIES.LEDGER_LIEN)
    private readonly ledgerLienRepo: LedgerLienRepository,
  ) {}

  async createAccount(params: {
    ownerId: string;
    book?: LedgerBook;
    type?: LedgerAccountType;
    description?: string;
    label?: string;
    name: string;
  }): Promise<{
    accountNumber: string;
  }> {
    const account = await this.chartOfAccountService.createAccount({
      type: params.type ?? LedgerAccountType.ASSET,
      name: params.name,
      description: params.description ?? 'Asset Account',
    });

    // create a genesis block block for this account
    const block = await this.accountBlockRepo.create({
      isCurrentBlock: true,
      status: AccountBlockStatus.OPEN,
      transactionsCount: 0,
      blockSize: Number(process.env['LEDGER_BLOCK_SIZE'] ?? '50'),
      accountId: uuidv4(),
    });

    const ledgerAccount = await this.ledgerAccountRepo.create({
      accountNumber: account.accountNumber,
      ownerId: params.ownerId,
      book: params.book ?? LedgerBook.CASH_RECEIPT,
      currentActiveBlockId: block.id,
      status: LedgerAccountStatus.APPROVED,
      label: params.label,
      blockCount: 1,
      particular: 'Asset Account',
    });

    block.set('accountId', ledgerAccount.dataValues.id);

    await block.save();

    return {
      accountNumber: ledgerAccount.dataValues.accountNumber,
    };
  }

  async createInternalAccounts(params: {
    ownerId: string;
    // generateExtraLedgerAccounts?: boolean;
    numberOfLedgerAccounts?: number;
  }): Promise<
    {
      accountNumber: string;
      ownerId: string;
      label: string;
    }[]
  > {
    const accounts: {
      accountNumber: string;
      ownerId: string;
      label: string;
    }[] = [];

    const accountIdGenerator = customAlphabet('0123456789', 8);
    let accountId = accountIdGenerator();

    if (params.numberOfLedgerAccounts && params.numberOfLedgerAccounts < 4) {
      throw new AppInputException('Number ledger accounts must be at least 4');
    }
    const len = params.numberOfLedgerAccounts ?? 4;

    for (let i = 1; i <= len; i++) {
      const resp = await this.createAccount({
        ownerId: params.ownerId,
        name: `A${i}-${accountId}`,
        label: `A${i}`,
      });

      if (i === 1) {
        accountId = resp.accountNumber;
      }

      accounts.push({
        accountNumber: resp.accountNumber,
        label: `A${i}`,
        ownerId: params.ownerId,
      });
    }

    return accounts;
  }

  async createAdditionalInternalAccounts(params: {
    ownerId: string;
    mainAccountNumber: string;
    ledgerAccountLabels: string[]; // A5, A6, ...
  }): Promise<
    {
      accountNumber: string;
      ownerId: string;
      label: string;
    }[]
  > {
    const accounts: {
      accountNumber: string;
      ownerId: string;
      label: string;
    }[] = [];

    for (let i = 0; i < params.ledgerAccountLabels.length; i++) {
      const resp = await this.createAccount({
        ownerId: params.ownerId,
        name: `${params.ledgerAccountLabels[i]}-${params.mainAccountNumber}`,
        label: `${params.ledgerAccountLabels[i]}`,
      });

      accounts.push({
        accountNumber: resp.accountNumber,
        label: `${params.ledgerAccountLabels[i]}`,
        ownerId: params.ownerId,
      });
    }

    return accounts;
  }

  async getInternalAccount(params: {
    label: string;
    ownerId: string;
  }): Promise<{
    accountNumber: string;
  }> {
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        label: params.label,
        ownerId: params.ownerId,
      },
    });

    if (!account) {
      throw new AppInputException('Invalid account Number');
    }

    return {
      accountNumber: account.dataValues.accountNumber,
    };
  }

  async getAccountPairs(params: { mainAccountNumber: string }): Promise<{
    A1: string;
    A2: string;
    A3: string;
    A4: string;
    A5?: string;
    A6?: string;
    A7?: string;
  }> {
    const mainAccount = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.mainAccountNumber,
      },
    });

    if (!mainAccount) {
      throw new AppInputException('Invalid Main Account Number');
    }

    const a2CoaAccount = await this.chartOfAccountService.findByName(
      `A2-${mainAccount.accountNumber}`,
    );

    const a3CoaAccount = await this.chartOfAccountService.findByName(
      `A3-${mainAccount.accountNumber}`,
    );

    const a4CoaAccount = await this.chartOfAccountService.findByName(
      `A4-${mainAccount.accountNumber}`,
    );

    const a5CoaAccount = await this.chartOfAccountService.findByName(
      `A5-${mainAccount.accountNumber}`,
    );

    const a6CoaAccount = await this.chartOfAccountService.findByName(
      `A6-${mainAccount.accountNumber}`,
    );

    const a7CoaAccount = await this.chartOfAccountService.findByName(
      `A7-${mainAccount.accountNumber}`,
    );

    if (!a2CoaAccount || !a3CoaAccount || !a4CoaAccount) {
      throw new AppInputException('Incomplete Account!!!');
    }

    const a2Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a2CoaAccount.accountNumber,
      },
    });

    const a3Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a3CoaAccount.accountNumber,
      },
    });

    const a4Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a4CoaAccount.accountNumber,
      },
    });

    let A5: string | undefined;
    let A6: string | undefined;
    let A7: string | undefined;

    if (a5CoaAccount) {
      const a5Account = await this.ledgerAccountRepo.findOne({
        where: {
          accountNumber: a5CoaAccount.accountNumber,
        },
      });

      if (a5Account) {
        A5 = a5Account.accountNumber;
      }
    }

    if (a6CoaAccount) {
      const a6Account = await this.ledgerAccountRepo.findOne({
        where: {
          accountNumber: a6CoaAccount.accountNumber,
        },
      });

      if (a6Account) {
        A6 = a6Account.accountNumber;
      }
    }

    if (a7CoaAccount) {
      const a7Account = await this.ledgerAccountRepo.findOne({
        where: {
          accountNumber: a7CoaAccount.accountNumber,
        },
      });

      if (a7Account) {
        A7 = a7Account.accountNumber;
      }
    }

    return {
      A1: mainAccount.dataValues.accountNumber,
      A2: a2Account?.dataValues.accountNumber,
      A3: a3Account?.dataValues.accountNumber,
      A4: a4Account?.dataValues.accountNumber,
      A5,
      A6,
      A7,
    };
  }

  async getAccount(params: { accountNumber: string }): Promise<IAccount> {
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!account) {
      throw new AppInputException('Invalid account Number');
    }

    const balance = await this.accountBalance({
      accountNumber: params.accountNumber,
    });

    // TODO: this is for test purposes, remove as soon as done
    // const balance = await this.slowAccountBalance({
    //   accountNumber: params.accountNumber,
    // });

    return {
      ...account.dataValues,
      balance,
    };
  }

  async getWalletAccounts(params: {
    mainAccountNumber: string;
  }): Promise<ILedgerAccountDetails[]> {
    const mainAccount = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.mainAccountNumber,
      },
    });

    if (!mainAccount) {
      throw new AppInputException('Invalid Main Account Number');
    }

    const a2CoaAccount = await this.chartOfAccountService.findByName(
      `A2-${mainAccount.accountNumber}`,
    );

    const a3CoaAccount = await this.chartOfAccountService.findByName(
      `A3-${mainAccount.accountNumber}`,
    );

    const a4CoaAccount = await this.chartOfAccountService.findByName(
      `A4-${mainAccount.accountNumber}`,
    );

    if (!a2CoaAccount || !a3CoaAccount || !a4CoaAccount) {
      throw new AppInputException('Incomplete Account!!!');
    }

    const a2Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a2CoaAccount.accountNumber,
      },
    });

    const a3Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a3CoaAccount.accountNumber,
      },
    });

    const a4Account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: a4CoaAccount.accountNumber,
      },
    });

    return [
      {
        accountNumber: mainAccount.dataValues.accountNumber,
        accountLabel: 'A1',
        balance: await this.accountBalance({
          accountNumber: mainAccount.dataValues.accountNumber,
        }),
        numberOfTransactionBlocks: mainAccount.dataValues.blockCount,
      },
      {
        accountNumber: a2Account?.dataValues.accountNumber,
        accountLabel: 'A2',
        balance: await this.accountBalance({
          accountNumber: a2Account?.dataValues.accountNumber,
        }),
        numberOfTransactionBlocks: a2Account?.dataValues.blockCount,
      },

      {
        accountNumber: a3Account?.dataValues.accountNumber,
        accountLabel: 'A3',
        balance: await this.accountBalance({
          accountNumber: a3Account?.dataValues.accountNumber,
        }),
        numberOfTransactionBlocks: a3Account?.dataValues.blockCount,
      },
      {
        accountNumber: a4Account?.dataValues.accountNumber,
        accountLabel: 'A4',
        balance: await this.accountBalance({
          accountNumber: a4Account?.dataValues.accountNumber,
        }),
        numberOfTransactionBlocks: a4Account?.dataValues.blockCount,
      },
    ];
  }

  async listTransactionBlocks(params: { accountNumber: string }) {
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    if (!account) {
      throw new AppInputException('Invalid account number');
    }

    const blocks = await this.accountBlockRepo.findAll({
      where: {
        accountId: account.dataValues.id,
      },
    });

    return blocks.map((b) => {
      return {
        id: b.dataValues.id,
        status: b.dataValues.status,
        isCurrentBlock: b.dataValues.isCurrentBlock,
        blockSize: b.dataValues.blockSize,
        transactionsCount: b.dataValues.trasanctionsCount,
        createdAt: new Date(Number(b.dataValues.createdAt)),
      };
    });
  }

  async initializeNewBlock(
    params: {
      accountNumber: string;
    },
    dbTransaction: Transaction,
  ): Promise<IAccount> {
    this.logger.debug(`Initializing a new block for: ${params.accountNumber}`);
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
      transaction: dbTransaction,
    });

    if (!account) {
      throw new AppInputException('Invalid account Number');
    }

    const balance = await this.accountBalance(
      {
        accountNumber: params.accountNumber,
      },
      dbTransaction,
    );

    const block = await this.accountBlockRepo.findOne({
      where: {
        id: account.dataValues.currentActiveBlockId,
      },
      transaction: dbTransaction,
    });

    if (!block) {
      throw new AppInputException('Invalid block');
    }

    if (
      Number(block.dataValues.transactionsCount) <
      Number(block.dataValues.blockSize)
    ) {
      return {
        ...account.dataValues,
        balance: balance,
      };
    }

    await block.update({
      status: AccountBlockStatus.CLOSE,
      isCurrentBlock: false,
    });

    const newBlock = await this.accountBlockRepo.create(
      {
        isCurrentBlock: true,
        status: AccountBlockStatus.OPEN,
        transactionsCount: 0,
        blockSize: Number(process.env['LEDGER_BLOCK_SIZE'] ?? '50'),
        accountId: account.dataValues.id,
      },
      {
        transaction: dbTransaction,
      },
    );

    account.set({
      currentActiveBlockId: newBlock.dataValues.id,
      blockCount: account.dataValues.blockCount + 1,
    });

    await account.save({ transaction: dbTransaction });

    return {
      ...account.dataValues,
      balance: balance,
    };
  }

  async accountBalance(
    params: { accountNumber: string },
    dbTransaction?: Transaction,
  ): Promise<number> {
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
      transaction: dbTransaction,
    });

    if (!account) {
      throw new AppInputException('Invalid account');
    }

    const blockId = account.dataValues.currentActiveBlockId;

    const block = await this.accountBlockRepo.findOne({
      where: {
        id: blockId,
      },
      transaction: dbTransaction,
    });

    if (!block) {
      throw new AppInputException('Invalid block');
    }

    const entries = await this.journalRepo.findAll({
      where: {
        blockId: block.dataValues.id,
      },
      transaction: dbTransaction,
    });

    let balance = 0;

    for (const entry of entries) {
      if (entry.dataValues.type === JournalType.DEBIT) {
        balance -= entry.dataValues.amount;
      } else {
        balance += entry.dataValues.amount;
      }
    }

    return balance;
  }

  async slowAccountBalance(params: { accountNumber: string }): Promise<number> {
    const account = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: params.accountNumber,
      },
    });

    const blockId = account?.dataValues.currentActiveBlockId;

    const block = await this.accountBlockRepo.findOne({
      where: {
        id: blockId,
      },
    });

    const entries = await this.journalRepo.findAll({
      where: {
        blockId: block?.dataValues.id,
      },
    });

    return new Promise((resolve) => {
      let balance = 0;

      setTimeout(() => {
        for (const entry of entries) {
          if (entry.dataValues.type === JournalType.DEBIT) {
            balance -= entry.dataValues.amount;
          } else {
            balance += entry.dataValues.amount;
          }
        }
        resolve(balance);
      }, 5000);
    });
  }

  async internalAccountExists(params: {
    ownerId: string;
    label: string;
  }): Promise<boolean> {
    const account = await this.ledgerAccountRepo.findOne({
      where: params,
    });

    if (account) return true;
    return false;
  }

  async accountStatus(params: { mainAccountNumber: string }): Promise<{
    balanced: boolean;
    accounts: LedgerAccountStatusInfo[];
  }> {
    const accountPairs = await this.getAccountPairs(params);

    const a1AccountBalance = await this.accountBalance({
      accountNumber: accountPairs.A1,
    });
    const a2AccountBalance = await this.accountBalance({
      accountNumber: accountPairs.A2,
    });
    const a3AccountBalance = await this.accountBalance({
      accountNumber: accountPairs.A3,
    });
    const a4AccountBalance = await this.accountBalance({
      accountNumber: accountPairs.A4,
    });

    const netBalance =
      a1AccountBalance + a2AccountBalance + a3AccountBalance + a4AccountBalance;

    return {
      balanced: netBalance === 0,
      accounts: [
        {
          accountNumber: accountPairs.A1,
          balance: a1AccountBalance,
          type: 'A1',
        },
        {
          accountNumber: accountPairs.A2,
          balance: a2AccountBalance,
          type: 'A2',
        },
        {
          accountNumber: accountPairs.A3,
          balance: a3AccountBalance,
          type: 'A3',
        },
        {
          accountNumber: accountPairs.A4,
          balance: a4AccountBalance,
          type: 'A4',
        },
      ],
    };
  }

  async addLien(params: {
    accountNumber: string;
    reference: string;
    amount: number;
    memo?: string;
  }): Promise<{
    lienId: string
  }> {
    const resp = await this.ledgerLienRepo.sequelizeInstance.transaction(async (sequelizeTransaction) => {
      const ledgerAccount = await this.ledgerAccountRepo.findOne({
        where: {
          accountNumber: params.accountNumber,
        },
        transaction: sequelizeTransaction,
      })
  
      const balance = await this.accountBalance({
        accountNumber: params.accountNumber,
      }, sequelizeTransaction)
  
      if(!ledgerAccount) {
        throw new AppInputException('Invalid ledger account number')
      }
  
      if(balance < params.amount) {
        throw new AppInputException('Unable to add lien: Insufficient balance on ledger')
      }
  
      ledgerAccount.lienBalance = ledgerAccount.lienBalance + params.amount
      await ledgerAccount.save();
  
      const lien = await this.ledgerLienRepo.create({
        accountNumber: params.accountNumber,
        lienAmount: params.amount,
        status: LedgerLienStatus.PENDING,
        lienReference: params.reference,
        memo: params.memo,
      }, {
        transaction: sequelizeTransaction
      });


      return {
        lienId: lien.id,
      };
    });

    return resp;
  }

  async debitLien(params: {
    lienReference: string;
    amount: number;
  }, sequelizeTransaction: Transaction): Promise<void> {
    const lien = await this.ledgerLienRepo.findOne({
      where: {
        lienReference: params.lienReference
      },
      transaction: sequelizeTransaction
    });

    if(!lien) {
      throw new AppInputException('Invalid lien reference')
    }

    if(lien.status !== LedgerLienStatus.PENDING) {
      throw new AppInputException('Lien already resolved')
    }

    if(lien.lienAmount !== params.amount) {
      throw new AppInputException('Lien amount mismatch')
    }

    const ledgerAccount = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: lien.accountNumber,
      },
      transaction: sequelizeTransaction,
    })

    if(!ledgerAccount) {
      throw new AppInputException('Invalid ledger account')
    }

    ledgerAccount.lienBalance = ledgerAccount.lienBalance - params.amount;
    lien.status = LedgerLienStatus.DEBITED;

    await lien.save({
      transaction: sequelizeTransaction
    });
    await ledgerAccount.save({
      transaction: sequelizeTransaction
    })
  }

  async removeLien(params: {
    lienReference: string;
    amount: number;
  }, sequelizeTransaction: Transaction): Promise<void> {
    const lien = await this.ledgerLienRepo.findOne({
      where: {
        lienReference: params.lienReference
      },
      transaction: sequelizeTransaction
    });

    if(!lien) {
      throw new AppInputException('Invalid lien reference')
    }

    if(lien.status !== LedgerLienStatus.PENDING) {
      throw new AppInputException('Lien already resolved')
    }

    if(lien.lienAmount !== params.amount) {
      throw new AppInputException('Lien amount mismatch')
    }

    const ledgerAccount = await this.ledgerAccountRepo.findOne({
      where: {
        accountNumber: lien.accountNumber,
      },
      transaction: sequelizeTransaction,
    })

    if(!ledgerAccount) {
      throw new AppInputException('Invalid ledger account')
    }

    ledgerAccount.lienBalance = ledgerAccount.lienBalance - params.amount;
    lien.status = LedgerLienStatus.REVERSED;

    await lien.save({
      transaction: sequelizeTransaction
    });
    await ledgerAccount.save({
      transaction: sequelizeTransaction
    })
  }

  async listLiens(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<LedgerLienModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.ledgerLienRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.ledgerLienRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }
}
