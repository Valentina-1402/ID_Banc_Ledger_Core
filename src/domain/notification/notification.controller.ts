import { Body, Controller, Patch, Post, UseFilters } from '@nestjs/common';
import { SvixIntegrationEventBusService } from './event/svix/svix-integration-event-bus.service';
import { ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateWehookDto, UpdateWehookUrlDto, WebhookResponseDto } from './dto';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';

@ApiTags('notification')
@Controller('notification')
@UseFilters(BaseAppExceptionsFilter)
export class NotificationController {
  constructor(
    private readonly svixIntegrationEventService: SvixIntegrationEventBusService,
  ) {}
  @ApiResponse({
    type: WebhookResponseDto,
  })
  @ApiBody({
    type: CreateWehookDto,
  })
  @Post('/webhook/create')
  async createWebhook(
    @Body() body: CreateWehookDto,
  ): Promise<WebhookResponseDto> {
    await this.svixIntegrationEventService.createWebhook(body);

    return {
      message: 'Webhook created!!!',
    };
  }

  @ApiResponse({
    type: WebhookResponseDto,
  })
  @ApiBody({
    type: UpdateWehookUrlDto,
  })
  @Patch('/webhook/updateUrl')
  async updateWebhookUrl(
    @Body() body: UpdateWehookUrlDto,
  ): Promise<WebhookResponseDto> {
    await this.svixIntegrationEventService.updateWebhookUrl(body);

    return {
      message: 'Webhook URL updated!!!',
    };
  }
}
