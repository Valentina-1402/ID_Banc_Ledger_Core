import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import { SchoolablePayAppAdminService } from './schoolable-pay-app.service';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SchoolTypes } from 'src/apps/schoolablepay/schoolablepay.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  CreateBusinessWalletPayloadDto,
  CreateSchoolablePaySchoolDto,
} from './dto/schoolablepay-admin.dto';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { FetchSchoolInvoiceAnalyticDto, FetchSchoolInvoicesDto } from 'src/apps/schoolablepay/dto/schoolablepay.invoice.dto';
import { SchoolablePayInvoiceService } from 'src/apps/schoolablepay/invoices/invoice.service';

@Controller('admin/schoolablepay')
@ApiTags('Schoolablepay Admin')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class SchoolablePayAppAdminController {
  constructor(private readonly appService: SchoolablePayAppAdminService,
    private readonly schoolablePayInvoiceService: SchoolablePayInvoiceService,
  ) {}

  @Put('/school/tertiary')
  @ApiOperation({
    description: 'Creates a tertiary school.',
  })
  @ApiBody({
    type: CreateSchoolablePaySchoolDto,
    description: 'Register a tertiary school',
  })
  async createSchool(@Body() data: CreateSchoolablePaySchoolDto) {
    const school = await this.appService.createSchool(
      data,
      SchoolTypes.TERTIARY,
    );
    return successResponse(school, {
      message: 'Tertiary school created successfully.',
    });
  }

  @Get('/schools')
  @ApiOperation({
    description: 'Fetches all schools.',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getSchools(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const schools = await this.appService.getSchools(queryInput);
    return successResponse(schools);
  }

  @Get('/school/:schoolId')
  @ApiOperation({
    description: 'Fetches a single school.',
  })
  @ApiParam({
    type: String,
    name: 'schoolId',
  })
  async getSchool(@Param('schoolId') schoolId: string) {
    const school = await this.appService.getSchool(schoolId);
    return successResponse(school);
  }

  @Get('/school/students/:schoolId')
  @ApiOperation({
    description: 'Fetches a school students.',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getSchoolStudents(
    @Query() query: PaginationQueryDto,
    @Param('schoolId') schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const students = await this.appService.getSchoolStudents(
      schoolId,
      queryInput,
    );
    return successResponse(students);
  }

  @Get('/school/transactions/:schoolId')
  @ApiOperation({
    description: 'Fetches a school wallet transactions',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  async getSchoolWalletTransactions(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortOrder')
    sortOrder: FilterQueryOrder.NEWEST_FIRST | FilterQueryOrder.OLDEST_FIRST,
    @Param('schoolId') schoolId: string,
  ) {
    const transactions = await this.appService.getSchoolWalletTransactions(
      schoolId,
      {
        order: sortOrder,
        pageNumber: page,
        pageSize: limit,
      },
    );
    return successResponse(transactions);
  }

  @Post('/school/wallet/block/:schoolId')
  @ApiOperation({
    description: 'Blocks a school wallet.',
  })
  async blockSchoolWallet(@Param('schoolId') schoolId: string) {
    const school = await this.appService.blockSchoolWallet(schoolId);
    return successResponse(school);
  }

  @Get('/school/student/wallets/:schoolId')
  @ApiOperation({
    description: 'Fetches all student wallets',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getSchoolStudentWallets(
    @Query() query: PaginationQueryDto,
    @Param('schoolId') schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const wallets = await this.appService.getSchoolWalletTransactions(
      schoolId,
      queryInput,
    );
    return successResponse(wallets);
  }

  @Post('/wallet/business/create')
  async createBusinessWallet(@Body() payload: CreateBusinessWalletPayloadDto) {
    const resp = await this.appService.createBusinessWallet(payload);

    return successResponse(resp);
  }

  @Get('/school/invoices/:schoolId')
  @ApiOperation({
    summary: 'An endpoint to get school invoices.',
  })
  @ApiParam({
    type: String,
    name: 'schoolId',
  })
  async getSchoolInvoices(
    @Param('schoolId') schoolId: string,
    @Query() query: FetchSchoolInvoicesDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.schoolablePayInvoiceService.getSchoolInvoices({
      sessionId: query.sessionId,
      termId: query.termId,
      mode: query.status,
      queryInput,
    }, schoolId);
    return successResponse(response);
  }

  @Get('/school/invoice/analytics/:schoolId')
  @ApiOperation({
    summary: 'An endpoint to get school invoice analytic for a school.',
  })
  @ApiParam({
    type: String,
    name: 'schoolId',
  })
  async invoiceAnalytics(
    @Param('schoolId') schoolId: string,
    @Query() query: FetchSchoolInvoiceAnalyticDto,
  ) {
    const response = await this.appService.invoiceAnalytics({
      sessionId: query.sessionId,
      termId: query.termId,
      schoolId,
      startDate: query.startDate,
      endDate: query.endDate,
    });
    return successResponse(response);
  }
}
