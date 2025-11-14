import { Injectable } from '@nestjs/common';
import {
  RevstackCreateWehookDto,
  RevstackUpdateWebhookResponseDto,
  RevstackUpdateWehookUrlDto,
  RevstackWebhookResponseDto,
} from './organization/dtos';
import { APP_LABELS } from 'src/core/types/apps';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { RevstackOrganizationService } from './organization/organization.service';
import { AppInputException } from 'src/core/exceptions';

@Injectable()
export class RevstackService {
  constructor(
    private readonly svixIntegrationEventService: SvixIntegrationEventBusService,
    private readonly revstackOrgService: RevstackOrganizationService,
  ) {}

  async createWebhook(params: {
    payload: RevstackCreateWehookDto;
    revstackOrgId: string;
  }): Promise<RevstackWebhookResponseDto> {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      params.revstackOrgId,
    );

    if (!organization) {
      throw new AppInputException('Organization not on revstack');
    }
    const resp = await this.svixIntegrationEventService.createWebhook({
      ...params.payload,
      organizationId: organization.id,
      appId: APP_LABELS.REVSTACK_APP,
    });

    return resp;
  }

  async updateWebhook(params: {
    payload: RevstackUpdateWehookUrlDto;
    revstackOrgId: string;
  }): Promise<RevstackUpdateWebhookResponseDto> {
    const organization = await this.revstackOrgService.findRevstackOrgById(
      params.revstackOrgId,
    );

    if (!organization) {
      throw new AppInputException('Organization not on revstack');
    }

    await this.svixIntegrationEventService.updateWebhookUrl({
      ...params.payload,
      organizationId: organization.id,
      appId: APP_LABELS.REVSTACK_APP,
      hash: '--',
    });

    return {
      message: 'Webhook url updated',
    };
  }
}
