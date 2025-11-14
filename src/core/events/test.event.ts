import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class TesEvent extends IntegrationEvent<TesEvent> {
  testId!: string;
  message!: string;
}
