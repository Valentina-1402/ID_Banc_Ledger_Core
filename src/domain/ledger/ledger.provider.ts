import { PaginationService } from '../../core/utils/pagination';
import { AccountService } from './account/account.service';
import { CoaService } from './coa/coa.service';
import { JournalService } from './journal/journal.service';
import { LedgerService } from './ledger.service';
import { TransactionQueueService } from './transaction/scheduler/transaction-queue.service';
import { TransactionService } from './transaction/transaction.service';

export const ledgerProviders = [
  LedgerService,
  AccountService,
  JournalService,
  CoaService,
  TransactionService,
  TransactionQueueService,
  PaginationService,
];
