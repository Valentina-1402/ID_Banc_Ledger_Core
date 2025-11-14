# Svix Integration Event Bus Service

The Svix Integration Event Bus Service is used to store and notify the system of events that have taking place in any module of the app using Svix Webhook as service.

> Note: if you are pulling the implementation code for the first time, run "npm install" to install svix library.

## How To Use Svix Integration Event Bus Service
Below are the steps to use the service:

1. Create an event class that has all the fields for your type of event inside ***src/core/events*** directory. The event class should extend IntegrationEvent abstract class. see example below:
```ts
import { IntegrationEvent } from 'src/domain/notification/event/integration-event.abstract';

export class TestCreatedEvent extends IntegrationEvent<TestCreatedEvent> {
  testId!: string;
  message!: string;
}
```


2. Import Notification Module into the Module you are working on. See example below:
```ts
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    NotificationModule,
  ],
  providers: [
    TestService,
  ],
  controllers: [
    TestController,
  ],
})
export class TestModule {}
```

3. Inject SvixIntegrationEventBusService into your service of choice. See example below:
```ts
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';

@Injectable()
export class TestService {
  constructor(
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
  ) {}
}
```

4. Publish your newly created event in your proper service method, See example below:
```ts
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { TestCreatedEvent } from 'src/core/events/test-created.event';

@Injectable()
export class TestService {
  constructor(
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
  ) {}

  async createTest(testId: string, message: string) {
    const event = new TestCreatedEvent({ testId: 'dhhdjjsjs', message: 'this is a test event' });
    await this.svixEventBusServcie.publish(event);

  }
}
```


## Event Naming Standard
The event standard should be:
> [ActionName]Event

> [ActionName] must be a in Pascal casing.

examples:

1. ProductCreatedEvent
2. PosTransactionRecievedEvent
3. UserLoggedInEvent


## Troubleshooting Errors
Below are some of the reasons why you maybe encountering errors while using the service and how to fix it:
### 1. Environment Variables
You have do have ***SVIX_AUTH_TOKEN*** declared and assigned a correct value in your ***.env*** file.

### 2. SvixIntegrationEventBusService Class NotificationModule Export Altered
Check that the ***SvixIntegrationEventBusService*** class was exported in the ***NotificationModule*** under ***domain*** module.

### 3. Your Event Class is not Extending IntegrationEvent Abstact Class
Check that your Event class extends ***IntegrationEvent*** abstact class. See step 1 in ***How To Use Svix Integration Event Bus Service***.