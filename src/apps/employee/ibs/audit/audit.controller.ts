import {
  Controller,
  Get,
  Param,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiParam,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { successResponse } from 'src/core/http/responses/common.response';
import { IbsAuditService } from './audit.service';
import { HttpResourceQuery, PaginationQueryDto } from 'src/core/utils/paginator/query-dto';


@Controller('app/employee/ibs')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/employee/ibs')
@ApiSecurity({
  'x-api-key': [],
})
export class IbsAuditController {
  constructor(
    private readonly IbsAuditService: IbsAuditService,
  ) {}

  
  @Get('audit-log/:ibsOrganizationId')
  @ApiParam({
    type: String,
    name: 'ibsOrganizationId',
  })
  async getOrganizationAuditLogs(
    @Param('ibsOrganizationId') ibsOrganizationId: string,
    @Query() query: PaginationQueryDto,
    ) {
      const queryInput = HttpResourceQuery.extractQuery(query);
      const logs = await this.IbsAuditService.getIbsOrganizationAuditLogs({
        ibsOrganizationId,
        queryInput,
      });

      return successResponse(logs);
  }

}
