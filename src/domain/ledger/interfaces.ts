import {
  AccountBlockStatus,
  JournalType,
  TransactionStatus,
} from '../../core/types/enums';

export interface IAccount {
  accountNumber: string;
  book: string;
  particular: string;
  ownerId?: string;
  currentActiveBlockId: string;
  balance: number;
  lienBalance: number;
  label?: string;
  blockCount: number;
  id: string;
  createdAt: string;
}

export interface IAccountBlock {
  id: string;
  accountId: string;
  status: AccountBlockStatus;
  blockSize: number;
  transactionsCount: number;
  createdAt: string;
}

export interface IAccountStatementItem {
  amount: number;
  type: JournalType;
  balance: number;
  date: string;
}

export interface IJournal {
  amount: number;
  type: JournalType;
  blockId: string;
  transactionId: string;
  createdAt: string;
}
export interface DependencyQueueItem {
  tx: TransactionInput;
  lockId: string;
  dependencies: string[];
}

export interface TransactionInput {
  entries: {
    accountNumber: string;
    amount: number;
    type: JournalType;
    memo?: string;
    ownerId?: string;
    organizationId?: string;
  }[];
}

export interface TransactionResponse {
  entries: {
    accountNumber: string;
    amount: number;
    type: JournalType;
    balance: number;
  }[];
  status: TransactionStatus;
  transactionId: string;
}

export interface LedgerAccountStatusInfo {
  accountNumber: string;
  type: 'A1' | 'A2' | 'A3' | 'A4';
  balance: number;
}

export interface ILedgerAccountDetails {
  accountNumber: string;
  numberOfTransactionBlocks: number;
  balance: number;
  accountLabel: string;
}
