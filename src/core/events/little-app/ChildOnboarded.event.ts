import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ChildOnboardedEvent extends IntegrationEvent<ChildOnboardedEvent> {
  parentInfo!: {
    firstName: string;
    phoneNumber: string;
    emailAddress: string;
  };
  childInfo!: {
    firstName: string;
    accountNumber: string;
    bankName: string;
    accountName: string;
  };
  schoolName!: string;
}
