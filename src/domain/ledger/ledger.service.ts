import { Inject, Injectable } from '@nestjs/common';
import { IGetQueries } from '../../core/utils/pagination';
import { AppInputException } from '../../core/exceptions';
import { JournalType } from '../../core/types/enums';
import { UserService } from '../../domain/user/user.service';
import { AccountService } from './account/account.service';
import { CoaService } from './coa/coa.service';
import { TransactionService } from './transaction/transaction.service';
import { LegderTransactionRepresentation } from '../../core/types/models/wallet.representation';
import { APP_REPOSITORIES } from 'src/core/constants';
import { VirtualWalletBalanceRepository } from 'src/core/database/repositories/virtual-wallet-balance.repo';

@Injectable()
export class LedgerService {
  constructor(
    private readonly accountService: AccountService,
    private readonly chartOfAccountService: CoaService,
    private readonly userService: UserService,
    private readonly transactionService: TransactionService,

    @Inject(APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE)
    private readonly virtualWalletBalanceRepo: VirtualWalletBalanceRepository,
  ) {}

  async createLedgerAccounts(params: {
    ownerId: string;
    numberOfLedgerAccounts?: number;
  }): Promise<{
    A1: string;
    A2: string;
    A3: string;
    A4: string;
    A5?: string;
    A6?: string;
  }> {
    const user = await this.userService.findById(params.ownerId);

    if (!user) {
      throw new AppInputException('Invalid User');
    }

    const accounts = await this.accountService.createInternalAccounts(params);

    return {
      A1: accounts[0].accountNumber,
      A2: accounts[1].accountNumber,
      A3: accounts[2].accountNumber,
      A4: accounts[3].accountNumber,
      A5: accounts[4]?.accountNumber,
      A6: accounts[5]?.accountNumber,
    };
  }

  async getAccount(accountNumber: string) {
    return this.accountService.getAccount({
      accountNumber,
    });
  }

  async getAccountStatus(accountNumber: string) {
    return this.accountService.accountStatus({
      mainAccountNumber: accountNumber,
    });
  }

  async getAllAccounts() {
    // TODO: paginate this
    return this.chartOfAccountService.listAccounts();
  }

  async queuedFundAccount(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A1,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A2,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A1
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    await this.updateVirtualBalance({
      balance,
      ledgerAccountNumber: accountPairs.A1,
    });

    return {
      tx,
      balance,
    };
  }

  async queuedWithdraw(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A1,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A3,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A1
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    await this.updateVirtualBalance({
      balance,
      ledgerAccountNumber: accountPairs.A1,
    });

    return {
      tx,
      balance,
    };
  }

  async queuedFundTransfer(params: {
    fromAccount: {
      accountNumber: string;
      ownerId?: string;
      organizationId?: string;
      lienReference?: string;
    };
    toAccount: {
      accountNumber: string;
      ownerId?: string;
      organizationId?: string;
    };
    amount: number;
    memo?: string;
  }) {
    const fromAccountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.fromAccount.accountNumber,
    });

    const toAccountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.toAccount.accountNumber,
    });

    const [tx1, tx2] = await this.transactionService.createQueuedP2pTransaction({
      fromTxRequest: {
        entries: [
          { 
            accountNumber: fromAccountPairs.A1,
            amount: params.amount,
            type: JournalType.DEBIT,
            memo: params.memo,
            ownerId: params.fromAccount.ownerId,
            organizationId: params.fromAccount.organizationId,
          },
          {
            accountNumber: fromAccountPairs.A4,
            amount: params.amount,
            type: JournalType.CREDIT,
            memo: params.memo,
            ownerId: params.fromAccount.ownerId,
            organizationId: params.fromAccount.organizationId,
          },
        ],
      },
      toTxRequest: {
        entries: [
          {
            accountNumber: toAccountPairs.A4,
            amount: params.amount,
            type: JournalType.DEBIT,
            memo: params.memo,
            ownerId: params.toAccount.ownerId,
            organizationId: params.toAccount.organizationId,
          },
          {
            accountNumber: toAccountPairs.A1,
            amount: params.amount,
            type: JournalType.CREDIT,
            memo: params.memo,
            ownerId: params.toAccount.ownerId,
            organizationId: params.toAccount.organizationId,
          },
        ],
      },
      lienReference: params.fromAccount.lienReference,
    },);

    // const tx1 = await this.transactionService.createQueuedTransaction({
    //   entries: [
    //     {
    //       accountNumber: fromAccountPairs.A1,
    //       amount: params.amount,
    //       type: JournalType.DEBIT,
    //       memo: params.memo,
    //       ownerId: params.fromAccount.ownerId,
    //       organizationId: params.fromAccount.organizationId,
    //     },
    //     {
    //       accountNumber: fromAccountPairs.A4,
    //       amount: params.amount,
    //       type: JournalType.CREDIT,
    //       memo: params.memo,
    //       ownerId: params.fromAccount.ownerId,
    //       organizationId: params.fromAccount.organizationId,
    //     },
    //   ],
    // });

    // const tx2 = await this.transactionService.createQueuedTransaction({
    //   entries: [
    //     {
    //       accountNumber: toAccountPairs.A4,
    //       amount: params.amount,
    //       type: JournalType.DEBIT,
    //       memo: params.memo,
    //       ownerId: params.toAccount.ownerId,
    //       organizationId: params.toAccount.organizationId,
    //     },
    //     {
    //       accountNumber: toAccountPairs.A1,
    //       amount: params.amount,
    //       type: JournalType.CREDIT,
    //       memo: params.memo,
    //       ownerId: params.toAccount.ownerId,
    //       organizationId: params.toAccount.organizationId,
    //     },
    //   ],
    // });

    const balance1 =
      tx1.entries[0].accountNumber === fromAccountPairs.A1
        ? tx1.entries[0].balance
        : tx1.entries[1].balance;

    const balance2 =
      tx2.entries[0].accountNumber === toAccountPairs.A1
        ? tx2.entries[0].balance
        : tx2.entries[1].balance;

    await this.updateVirtualBalance({
      balance: balance1,
      ledgerAccountNumber: fromAccountPairs.A1,
    });

    await this.updateVirtualBalance({
      balance: balance2,
      ledgerAccountNumber: toAccountPairs.A1,
    });

    return {
      fromTx: {
        tx: tx1,
        balance: balance1,
      },
      toTx: {
        tx: tx2,
        balance: balance2,
      },
    };
  }

  async queuedRepayOverdraft(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
    poolAccountInfo: {
      overdraftLedgerAccountNumber: string;
      interestRevenueLedgerAccountNumber: string;
      ownerId: string;
    }
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    if (!accountPairs.A6 || !accountPairs.A7) {
      throw new AppInputException('Incomplete overdraft accounts');
    }

    const poolAccountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.poolAccountInfo.overdraftLedgerAccountNumber,
    });

    const txPool = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: poolAccountPairs.A4,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: `Overdraft repayment from ${params.accountNumber}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
        {
          accountNumber: poolAccountPairs.A1,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `Overdraft repayment from ${params.accountNumber}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
      ],
    });

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A6,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `${params.memo}___${txPool.transactionId}`,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A1,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: `${params.memo}___${txPool.transactionId}`,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A6
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    await this.updateVirtualBalance({
      balance,
      ledgerAccountNumber: accountPairs.A1,
    });

    return {
      tx,
      balance,
    };
  }

  async queuedGiveOverdraft(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
    poolAccountInfo: {
      overdraftLedgerAccountNumber: string;
      interestRevenueLedgerAccountNumber: string;
      ownerId: string;
    }
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    if (!accountPairs.A6 || !accountPairs.A7) {
      throw new AppInputException('Incomplete overdraft accounts');
    }

    const poolAccountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.poolAccountInfo.overdraftLedgerAccountNumber,
    });

    const txPool = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: poolAccountPairs.A1,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: `Overdraft payment to ${params.accountNumber}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
        {
          accountNumber: poolAccountPairs.A4,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `Overdraft payment to ${params.accountNumber}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
      ],
    });

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A6,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: `${params.memo}___${txPool.transactionId}`,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A1,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `${params.memo}___${txPool.transactionId}`,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A6
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    await this.updateVirtualBalance({
      balance,
      ledgerAccountNumber: accountPairs.A1,
    });

    return {
      tx,
      balance,
    };
  }

  async queuedAccrueOverdraftInterest(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    if (!accountPairs.A6 || !accountPairs.A7) {
      throw new AppInputException('Incomplete overdraft accounts');
    }

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A7,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A3,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: params.memo,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A7
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    return {
      tx,
      balance,
    };
  }

  async queuedRepayOverdraftInterest(params: {
    accountNumber: string;
    amount: number;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
    poolAccountInfo: {
      overdraftLedgerAccountNumber: string;
      interestRevenueLedgerAccountNumber: string;
      ownerId: string;
    }
  }) {
    const accountPairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.accountNumber,
    });

    if (!accountPairs.A6 || !accountPairs.A7) {
      throw new AppInputException('Incomplete overdraft accounts');
    }

    const tx = await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: accountPairs.A7,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `${params.memo}`,
          ownerId: params.ownerId,
          organizationId: params.organizationId,
        },
        {
          accountNumber: accountPairs.A1,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: params.memo,
          ownerId: `${params.memo}`,
          organizationId: params.organizationId,
        },
      ],
    });

    const interestRevenuePairs = await this.accountService.getAccountPairs({
      mainAccountNumber: params.poolAccountInfo.interestRevenueLedgerAccountNumber,
    });

    await this.transactionService.createQueuedTransaction({
      entries: [
        {
          accountNumber: interestRevenuePairs.A1,
          amount: params.amount,
          type: JournalType.CREDIT,
          memo: `Overdraft Interest Revenue payment for ${params.accountNumber}___${tx.transactionId}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
        {
          accountNumber: interestRevenuePairs.A2,
          amount: params.amount,
          type: JournalType.DEBIT,
          memo: `Overdraft Interest Revenue payment for ${params.accountNumber}___${tx.transactionId}`,
          ownerId: params.poolAccountInfo.ownerId,
        },
      ],
    });

    const balance =
      tx.entries[0].accountNumber === accountPairs.A7
        ? tx.entries[0].balance
        : tx.entries[1].balance;

    return {
      tx,
      balance,
    };
  }

  async listWalletTransactions(
    queryFilter: IGetQueries,
    params: {
      ownerId?: string;
      organizationId?: string;
    },
  ): Promise<{
    data: LegderTransactionRepresentation[];
    total: number;
    totalRecords: number;
    page: number;
  }> {
    return this.transactionService.listWalletTransactions(queryFilter, params);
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
    // return this.transactionService.listWalletTransactionsByAccount({
    //   accountNumber: params.accountNumber,
    // });
    return this.transactionService.listWalletTransactions(params.queryFilter, {
      accountNumber: params.accountNumber,
    });
  }

  async getWalletTransactionById(
    walletTransactionId: string,
  ): Promise<LegderTransactionRepresentation> {
    return this.transactionService.getWalletTransactionById(
      walletTransactionId,
    );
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
    return this.transactionService.listWalletTransactionsByAccount({
      accountNumber: params.accountNumber,
    });
  }

  private async updateVirtualBalance(params: {
    ledgerAccountNumber: string;
    balance: number;
  }): Promise<void> {
    if (params.balance < 0) {
      return;
    }

    try {
      await this.virtualWalletBalanceRepo.sequelizeInstance.query(
        `UPDATE virtual_wallet_balances SET balance = '${params.balance}' WHERE ledger_account_number = '${params.ledgerAccountNumber}'`,
      );
    } catch (e) {
      console.log(e);
    }
  }
}
