/* eslint-disable @typescript-eslint/no-explicit-any */
import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class PayrollTransactionEvent extends IntegrationEvent<PayrollTransactionEvent> {
  appId?: string;
  type?: 'debit' | 'credit';
  txRef?: string;
  organizationId?: string;
  userId?: string;
  walletId?: string;
  amount?: any;
  fromAccount?: any;
  reference?: any;
  status: string;
  sessionId: string;
}
