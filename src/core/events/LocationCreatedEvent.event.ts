import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class LocationCheckEvent extends IntegrationEvent<LocationCheckEvent> {
  type!: string;
  accessLocationId!: string;
  accessLocationName!: string;
  userId!: string;
  userFullName!: string;
  organizationName!: string;
}
