import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class IposPosTransactionEvent extends IntegrationEvent<IposPosTransactionEvent> {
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
}
