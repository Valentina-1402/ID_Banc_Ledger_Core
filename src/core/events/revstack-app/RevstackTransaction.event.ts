/* eslint-disable @typescript-eslint/no-explicit-any */
import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class RevstackTransactionEvent extends IntegrationEvent<RevstackTransactionEvent> {
  type: 'debit' | 'credit';
  txRef: string;
  organizationId: string;
  userId: string;
  walletId: string;
  amount: number;
  fromAccount: any;
  narration: string;
  balance: any;
  toAccountName?: any;
  appId: string;
  status: string;
  sessionId: string;
  reference: string;
}
