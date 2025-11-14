import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class StaffOnboardedEvent extends IntegrationEvent<StaffOnboardedEvent> {
  firstName!: string;
  lastName!: string;
  phoneNumber!: string;
  emailAddress!: string;
  littleStaffId!: string;
  userId!: string;
}
