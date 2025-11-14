import { Injectable } from '@nestjs/common';
import { IntegrationEvent } from './integration-event.abstract';

@Injectable()
export abstract class IntegrationEventBus {
  //constructor(protected readonly typeResolver: TypeResolver) { }

  abstract publish(event: IntegrationEvent): Promise<void>;
}
