import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class WithdrawalRequestCreatedEvent extends IntegrationEvent<WithdrawalRequestCreatedEvent> {
  pendingTransactionId!: string;
  schoolName!: string;
  firstName!: string;
  LastName!: string;
  phoneNumber!: string;
  emailAddress!: string;
  narration!: string;
  amount!: number;
  metaData?: any;
}
