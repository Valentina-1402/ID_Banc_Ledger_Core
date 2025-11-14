import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { AdminLittleAppService } from './little.service';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ConnectSchoolToLittleDto,
  CreateTagDto,
  DeleteTagDto,
  GetSchoolableSchoolsDto,
  LittleAnalyticActiveTerminalQuery,
  LittleAnalyticActiveTerminalsResponse,
  LittleAnalyticCardSalesQuery,
  LittleAnalyticCardSalesResponse,
  LittleAnalyticDateRangeSchoolQuery,
  LittleAnalyticOrgTerminalResponse,
  LittleAnalyticSchoolResponse,
  LittleAnalyticTerminalSalesResponse,
  LittleAnalyticTerminalsResponse,
  LittleAnalyticTransactionChargesResponse,
  TagDto,
  TagItemDto,
  UnTagItemDto,
  UpdateLittleUser,
  UpdateTagDto,
} from './dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AdminLittleAnalyticService } from './little.analytics';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { UpdateChildOrParentOnLittleDto } from 'src/apps/little/dto/onboard.dto';
import { LittleService } from 'src/apps/little/little.service';

@Controller('admin/little')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('Little Admin')
export class AdminLittleAppController {
  constructor(
    private readonly adminLittleAppService: AdminLittleAppService,
    private readonly adminLittleAnalytic: AdminLittleAnalyticService,
    private readonly littleService: LittleService,
  ) {}

  @ApiParam({
    type: String,
    name: 'littleUserId',
  })
  @ApiBody({
    type: UpdateLittleUser,
  })
  @Patch('update-little-user/:littleUserId')
  async updateLittleUser(
    @Param('littleUserId') littleUserId: string,
    @Body() body: UpdateLittleUser,
  ) {
    const response = await this.adminLittleAppService.updateLittleUser({
      id: littleUserId,
      email: body.email,
      phoneNo: body.phoneNo,
    });

    return successResponse(response);
  }

  @Get('/analytic/card-sales')
  @ApiQuery({
    name: 'organizationId',
    required: false,
    type: String,
    description: 'Use this to fetch for a particular school',
  })
  @ApiQuery({
    name: 'sortWeek',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortMonth',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortYear',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date',
  })
  @ApiResponse({
    type: LittleAnalyticCardSalesResponse,
  })
  async getCardSalesAnalytics(@Query() query: LittleAnalyticCardSalesQuery) {
    const response = await this.adminLittleAnalytic.getCardsSales(query);
    return successResponse(response);
  }

  @Get('/analytic/terminals')
  @ApiResponse({
    type: LittleAnalyticTerminalsResponse,
  })
  @ApiQuery({
    name: 'today',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'days',
    required: false,
    type: String,
    description:
      'This takes a number. example: 7, 21, 30, 90 should be numbers of days.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async getAllTerminals(
    @Query('today') today: string,
    @Query('days') days: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
  ) {
    const response = await this.adminLittleAnalytic.getAllTerminals(
      {
        today,
        days,
      },
      {
        page,
        limit,
        sortField,
        sortOrder,
      },
    );
    return successResponse(response);
  }

  @Get('/analytic/schools')
  @ApiResponse({
    type: LittleAnalyticSchoolResponse,
  })
  @ApiQuery({
    name: 'today',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'days',
    required: false,
    type: String,
    description:
      'This takes a number. example: 7, 21, 30, 90 should be numbers of days.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async getSchoolsTransactions(
    @Query('today') today: string,
    @Query('days') days: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
  ) {
    const response = await this.adminLittleAnalytic.getSchoolsTransactions(
      {
        today,
        days,
      },
      {
        page,
        limit,
        sortField,
        sortOrder,
      },
    );
    return successResponse(response);
  }

  @Get('/analytic/org/terminals')
  @ApiResponse({
    type: LittleAnalyticOrgTerminalResponse,
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async getOrganisationTerminals(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
  ) {
    const response = await this.adminLittleAnalytic.getOrganisationTerminals({
      page,
      limit,
      sortField,
      sortOrder,
    });
    return successResponse(response);
  }

  @Get('/analytic/active/terminals')
  @ApiResponse({
    type: LittleAnalyticActiveTerminalsResponse,
  })
  @ApiQuery({
    name: 'schoolId',
    required: false,
    type: String,
    description: 'Use this to fetch for a particular school',
  })
  @ApiQuery({
    name: 'sortWeek',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortMonth',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortDate',
    required: false,
    type: String,
    description: 'Sort by date',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getActiveTerminals(@Query() query: LittleAnalyticActiveTerminalQuery) {
    const response = await this.adminLittleAnalytic.getActiveTerminals(query);
    return successResponse(response);
  }

  @Get('/analytic/transaction/charges')
  @ApiResponse({
    type: LittleAnalyticTransactionChargesResponse,
  })
  @ApiQuery({
    name: 'schoolId',
    required: false,
    type: String,
    description: 'Use this to fetch for a particular school',
  })
  @ApiQuery({
    name: 'sortWeek',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortMonth',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortDate',
    required: false,
    type: String,
    description: 'Sort by date',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    type: String,
    description: 'Start date',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    type: String,
    description: 'End date',
  })
  async getTotalTransactionCharges(
    @Query() query: LittleAnalyticDateRangeSchoolQuery,
  ) {
    const response = await this.adminLittleAnalytic.getTotalTransactionCharges(
      query,
    );
    return successResponse(response);
  }

  @Get('/analytic/terminal/sales')
  @ApiResponse({
    type: LittleAnalyticTerminalSalesResponse,
  })
  @ApiQuery({
    name: 'schoolId',
    required: false,
    type: String,
    description: 'Use this to fetch for a particular school',
  })
  @ApiQuery({
    name: 'sortWeek',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortMonth',
    required: false,
    type: String,
    enum: ['yes', 'no'],
  })
  @ApiQuery({
    name: 'sortDate',
    required: false,
    type: String,
    description: 'Sort by date',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async getTotalTerminalSales(
    @Query('schoolId') schoolId: string,
    @Query('sortWeek') sortWeek: string,
    @Query('sortMonth') sortMonth: string,
    @Query('sortDate') sortDate: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
  ) {
    const response = await this.adminLittleAnalytic.getTerminalSales(
      {
        schoolId,
        sortDate,
        sortMonth,
        sortWeek,
      },
      {
        page,
        limit,
        sortField,
        sortOrder,
      },
    );
    return successResponse(response);
  }

  @Get('nfc-card/list')
  async listLittleNfcCards(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listLittleNfcCards({
      queryInput,
    });
    return resp;
  }

  @Get('wallet/list')
  async listLittleWallets(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listLittleWallets({
      queryInput,
    });
    return resp;
  }

  @Get('wallet/list-from-main-table')
  async listLittleWalletsFromWalletTable(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $or: [
        {
          accountName: {
            $ilike: `Little -%`,
          },
        },
        {
          accountName: {
            $ilike: `Little-%`,
          },
        },
      ],
    });
    const resp =
      await this.adminLittleAppService.listLittleWalletsFromWalletTable({
        queryInput: mergedInput,
      });
    return resp;
  }

  @Post('school/remove/:organizationId')
  async removeSchoolFromLittle(
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.adminLittleAppService.removeSchoolFromLittle({
      organizationId,
    });
    return resp;
  }

  @ApiBody({
    type: CreateTagDto
  })
  @ApiResponse({
    type: TagDto
  })
  @Post('tag/create')
  async createTag(
    @Body() body: CreateTagDto,
  ) {
    const resp = await this.adminLittleAppService.createTag(body);
    return resp;
  }

  @ApiBody({
    type: UpdateTagDto
  })
  @ApiResponse({
    type: TagDto
  })
  @Patch('tag/update')
  async updateTag(
    @Body() body: UpdateTagDto,
  ) {
    const resp = await this.adminLittleAppService.updateTag(body);
    return resp;
  }

  @ApiBody({
    type: DeleteTagDto
  })
  @Delete('tag/delete')
  async deleteTag(
    @Body() body: DeleteTagDto,
  ) {
    const resp = await this.adminLittleAppService.deleteTag(body);
    return resp;
  }

  @ApiBody({
    type: TagItemDto
  })
  @Post('tag/add-item')
  async tagItem(
    @Body() body: TagItemDto,
  ) {
    const resp = await this.adminLittleAppService.tagItem(body);
    return resp;
  }

  @ApiBody({
    type: UnTagItemDto
  })
  @Delete('tag/remove-item')
  async unTtagItem(
    @Body() body: UnTagItemDto,
  ) {
    const resp = await this.adminLittleAppService.unTagItem(body);
    return resp;
  }

  @Get('/tag/list')
  async listTags(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listTags({ queryInput });

    return resp;
  }

  @Get('/tag/list-items')
  async listTagItemss(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listTagItems({ queryInput });

    return resp;
  }

  @Get('/list/schoolable/schools')
  @ApiOperation({
    summary: 'List schoolable schools',
  })
  async listSchoolableSchools(
    @Query() query: GetSchoolableSchoolsDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listSchoolablePaySchools({ queryInput, type: query.type });

    return resp;
  }

  @Post('/connect-school-to-little')
  @ApiBody({
    type: ConnectSchoolToLittleDto,
  })
  @ApiOperation({
    summary: 'Connect schoolable school to Little',
  })
  async connectSchoolToLittle(
    @Body() body: ConnectSchoolToLittleDto,
  ) {
    const resp = await this.adminLittleAppService.connectSchoolToLittle(body);

    return successResponse(resp);
  }

  @Get('/list/little-schools/bridges')
  @ApiOperation({
    summary: 'List Schoolable schools connected to Little',
    description: 'Avaliable joins (organization, school, owner, littleOrganization)'
  })
  async listLittleSchoolBridges(
    @Query() query: GetSchoolableSchoolsDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminLittleAppService.listLittleSchoolBridges({ queryInput, type: query.type });

    return resp;
  }

  @Post('/update/little-user-info')
  @ApiBody({
    type: UpdateChildOrParentOnLittleDto,
    description: 'Update child or parent information on little',
  })
  @ApiOperation({
    summary: 'Update child or parent information on little',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  async updateLittleUserInfo(@Body() body: UpdateChildOrParentOnLittleDto) {
    const response = await this.littleService.updateLittleChildOrParentInfo(body);
    return successResponse(response);
  }
  
}
