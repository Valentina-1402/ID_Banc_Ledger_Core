import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class LittleParentInviteEvent extends IntegrationEvent<LittleParentInviteEvent> {
  phoneNumber: string;
  emailAddress: string;
  defaultPassword: string;
}
