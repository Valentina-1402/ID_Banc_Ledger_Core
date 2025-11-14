import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseFilters,
  UseGuards,
  Query,
} from '@nestjs/common';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { RevstackVendorsService } from './vendors.service';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { OrganizationMemberGuard } from 'src/core/guards/organization-member.guard';
import { successResponse } from 'src/core/http/responses/common.response';
import { RevstackAppPaymentService } from '../invoices/payment.service';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiBearerAuth()
@ApiTags('Revstack Vendors')
@UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization/:organizationId/vendors')
export class RevstackVendorsController {
  constructor(
    private readonly vendorsService: RevstackVendorsService,
    private readonly revstackAppPaymentService: RevstackAppPaymentService,
  ) {}

  @Post()
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({ summary: 'Create a new vendor' })
  @ApiBody({ type: CreateVendorDto })
  async create(
    @Param('organizationId') organizationId: string,
    @Body() createVendorDto: CreateVendorDto,
  ) {
    const vendor = await this.vendorsService.create(
      organizationId,
      createVendorDto,
    );
    return successResponse(vendor);
  }

  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({
    summary: 'List vendors for organization with Pagination Enabled',
  })
  @Get()
  async findAll(
    @Param('organizationId') organizationId: string,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    const vendors = await this.vendorsService.findAllOrganizationVendor(
      organizationId,
      queryInput,
    );
    return successResponse(vendors);
  }

  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @Get(':vendorId')
  async findOne(@Param('vendorId') vendorId: string) {
    const vendor = await this.vendorsService.findVendorById(vendorId);
    return successResponse(vendor);
  }

  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @Patch(':vendorId')
  async update(
    @Param('vendorId') vendorId: string,
    @Body() updateVendorDto: UpdateVendorDto,
  ) {
    const vendor = await this.vendorsService.update(vendorId, updateVendorDto);
    return successResponse(vendor);
  }

  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @Delete(':vendorId')
  async remove(@Param('vendorId') vendorId: string) {
    const vendor = await this.vendorsService.remove(vendorId);
    return successResponse(vendor);
  }

  @Get(':vendorId/invoices')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @ApiOperation({ description: 'get invoices for a vendor' })
  async getVendorInvoices(@Param('vendorId') vendorId: string) {
    const vendorInvoices = await this.vendorsService.getVendorInvoices(
      vendorId,
    );
    return successResponse(vendorInvoices);
  }

  @Get(':vendorId/invoices/:invoiceId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  @ApiOperation({ description: 'get a vendor invoice' })
  async getVendorInvoice(
    @Param('vendorId') vendorId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    const vendorInvoice = await this.vendorsService.getVendorInvoice(
      vendorId,
      invoiceId,
    );
    return successResponse(vendorInvoice);
  }

  @Get(':vendorId/payments')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @ApiOperation({ description: 'get payments for a vendor' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async getVendorPayments(
    @Param('organizationId') organizationId: string,
    @Param('vendorId') vendorId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
  ) {
    const vendorPayments =
      await this.revstackAppPaymentService.getVendorPayments(
        organizationId,
        vendorId,
        { page, limit, sortField, sortOrder, filter },
      );
    return successResponse(vendorPayments);
  }

  @Get(':vendorId/payments/:paymentId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'vendorId', type: String })
  @ApiParam({ name: 'paymentId', type: String })
  @ApiOperation({ description: 'get a vendor payment' })
  async getVendorPayment(
    @Param('vendorId') vendorId: string,
    @Param('paymentId') paymentId: string,
  ) {
    const vendorPayment = await this.revstackAppPaymentService.findPaymentById(
      paymentId,
    );
    return successResponse(vendorPayment);
  }
}
