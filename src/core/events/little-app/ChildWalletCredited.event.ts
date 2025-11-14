import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ChildWalletCreditedEvent extends IntegrationEvent<ChildWalletCreditedEvent> {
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
