import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { AdminInvoiceService } from './admin.invoice.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { AdminInvoiceQueryDto } from './dto/admin-invoice-query.dto';
import { InvoiceResponse } from 'src/core/http/responses/models/invoice.response';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiTags('invoice admin')
@Controller('admin/invoice')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminInvoiceController {
  constructor(private readonly adminInvoiceService: AdminInvoiceService) {}

  @Get('/all')
  @ApiResponse({
    type: InvoiceResponse,
  })
  @ApiQuery({
    type: AdminInvoiceQueryDto,
    example: ['status', 'organization'],
  })
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid employee payroll app ID',
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getAllInvoices(
    @Query() paginationQuery: PaginationQueryDto,
    @Query() query: AdminInvoiceQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    const response = await this.adminInvoiceService.getAllInvoices(
      query,
      queryInput,
    );

    return successResponse(response);
  }

  @Get('/:invoiceId')
  @ApiParam({
    name: 'invoiceId',
    type: String,
    description: 'A valid Invoice ID',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async getInvoiceById(@Param('invoiceId') invoiceId: string) {
    try {
      return successResponse({
        invoice: await this.adminInvoiceService.getInvoiceById(invoiceId),
      });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }
}
