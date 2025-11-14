import { Controller, Get, Param, Query, UseFilters } from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminEventLogsService } from './admin.event-logs.service';
import { EventLogResponse } from 'src/core/http/responses/models/event-logs.response';
import { successResponse } from 'src/core/http/responses/common.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions/base.exception';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiTags('event-logs admin')
@Controller('admin/event-logs')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminEventsLogsController {
  constructor(private readonly adminEventLogsService: AdminEventLogsService) {}

  @ApiResponse({
    type: [EventLogResponse],
  })
  @Get()
  async getAllEventsLogs() {
    const eventLogs = await this.adminEventLogsService.getAllEventLogs();
    return successResponse(eventLogs);
  }

  @ApiResponse({
    type: EventLogResponse,
  })
  @ApiParam({
    type: String,
    name: 'eventLogId',
  })
  @Get(':eventLogId')
  async getOneEventLog(@Param('eventLogId') eventLogId: string) {
    const eventLog = await this.adminEventLogsService.getEventLogById(
      eventLogId,
    );
    return successResponse(eventLog);
  }

  @Get('/publish/test-event')
  async publish() {
    await this.adminEventLogsService.publishTestEvent();
  }

  @Get('/webhooks')
  async listTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminEventLogsService.listWebhookRecords({
      queryInput,
    });

    return resp;
  }
}
