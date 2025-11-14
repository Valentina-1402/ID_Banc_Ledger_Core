import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class ParentOnboardedEvent extends IntegrationEvent<ParentOnboardedEvent> {
  firstName!: string;
  lastName!: string;
  phoneNumber!: string;
  emailAddress!: string;
  littleParentId!: string;
  userId!: string;
}
