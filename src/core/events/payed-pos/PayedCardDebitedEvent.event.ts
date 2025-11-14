import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class PayedCardDebitedEvent extends IntegrationEvent<PayedCardDebitedEvent> {
  transactionReference: string;
  cardReference: string;
  amount: number;
  discountAmount: number;
  currency: string;
  serviceFee: number;
  status: string;
  statusCode: string;
  transactionType: string;
  terminalId: string;
  serialNumber: string;
  statusDescription: string;
  transactionDate: string;
  hash?: string;
  channel?: string;
  organizationName: string;
  accountNumber: string;
  accountName: string;
  metaData?: Record<string, any>;
}
