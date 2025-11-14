import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ChildAccountDetailEvent extends IntegrationEvent<ChildAccountDetailEvent> {
  schoolInfo!: {
    name: string;
  };
  parentInfo!: {
    firstName: string;
    phoneNumber: string;
    emailAddress: string;
  };
  childAccount!: {
    accountNumber: string;
    bankName: string;
    accountName: string;
  };
}
