import { JournalType } from '../core/types/enums';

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
