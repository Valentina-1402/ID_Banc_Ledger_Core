import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ChildWalletDebitedEvent extends IntegrationEvent<ChildWalletDebitedEvent> {
  parentInfo!: {
    firstName: string;
    phoneNumber: string;
    emailAddress: string;
  };
  childInfo!: {
    firstName: string;
    accountNumber: string;
    balance: number;
  };
  schoolName!: string;
  date!: string;
  transactionRef!: string;
  amount!: number;
}
