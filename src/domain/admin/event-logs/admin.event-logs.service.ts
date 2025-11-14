import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import WebhookModel from 'src/core/database/models/webhook.model';
import { EventLogRepository } from 'src/core/database/repositories/event-log.repo';
import { WebhookRepository } from 'src/core/database/repositories/webhook.repo';
import { TesEvent } from 'src/core/events/test.event';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';

@Injectable()
export class AdminEventLogsService {
  constructor(
    @Inject(APP_REPOSITORIES.EVENT_LOGS)
    private readonly eventLogsRepository: EventLogRepository,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    @Inject(APP_REPOSITORIES.WEBHOOK)
    private readonly webhookRepository: WebhookRepository,
  ) {}

  async getAllEventLogs() {
    const eventLogs = await this.eventLogsRepository.findAll();
    return eventLogs;
  }

  async getEventLogById(id: string) {
    const eventLog = await this.eventLogsRepository.findByPk(id);
    return eventLog;
  }

  async publishTestEvent() {
    await this.svixEventBusServcie.publish(
      new TesEvent({ testId: 'dhhdjjsjs', message: 'this is a test event' }),
    );
  }

  async listWebhookRecords(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<WebhookModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.webhookRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.webhookRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }
}
