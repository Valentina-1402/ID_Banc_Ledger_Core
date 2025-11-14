import {
  UseGuards,
  UseFilters,
  Controller,
  Post,
  Param,
  Body,
  Get,
  Put,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { OrganizationMemberGuard } from 'src/core/guards/organization-member.guard';
import { UpdateInvoiceDto } from 'src/domain/invoice/dto/invoice.dto';
import { RevstackInvoiceService } from './invoice.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  CreateInvoiceItemDto,
  UpdateInvoiceItemDto,
} from 'src/domain/invoice/dto/invoice-item.dto';
import { CreateRevstackInvoiceDTO } from './dto/index.dto';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiBearerAuth()
@ApiTags('Revstack Invoice')
@UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization/:organizationId/invoices')
export class RevstackInvoiceController {
  constructor(
    private readonly revstackInvoiceService: RevstackInvoiceService,
  ) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get Organization Invoices Summary' })
  @ApiOkResponse({ description: 'Invoices summary retrieved successfully' })
  @ApiParam({ name: 'organizationId', type: String })
  async getOrganizationInvoicesSummary(
    @Param('organizationId') organizationId: string,
  ) {
    const summary =
      await this.revstackInvoiceService.getOrganizationInvoiceSummary(
        organizationId,
      );
    return successResponse(summary, {
      message: 'Invoices summary retrieved successfully',
    });
  }

  @Post()
  @ApiOperation({ summary: 'Create Invoice' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiCreatedResponse({ description: 'Invoice created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  async createInvoice(
    @Param('organizationId') organizationId: string,
    @Body() invoiceData: CreateRevstackInvoiceDTO,
  ) {
    const invoice = await this.revstackInvoiceService.createInvoice({
      ...invoiceData,
      organizationId,
    });
    return successResponse(invoice, {
      message: 'Invoice created successfully',
    });
  }

  @Get(':invoiceId')
  @ApiOperation({ summary: 'Get Invoice by Id' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOkResponse({ description: 'Invoice retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  async getInvoiceById(@Param('invoiceId') invoiceId: string) {
    const invoice = await this.revstackInvoiceService.getInvoiceById(invoiceId);
    return successResponse(invoice, {
      message: 'Invoice retrieved successfully',
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get Organization Invoices' })
  @ApiOkResponse({ description: 'Invoices retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Invoices not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getOrganizationInvoices(
    @Param('organizationId') organizationId: string,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    const invoices = await this.revstackInvoiceService.getOrganizationInvoices(
      organizationId,
      queryInput,
    );
    return successResponse(invoices, {
      message: 'Invoices retrieved successfully',
    });
  }

  @Get('group/:groupId')
  @ApiOperation({ summary: 'Get Customer Group Invoices' })
  @ApiOkResponse({ description: 'Invoices retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Invoices not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getCustomerGroupInvoices(
    @Param('organizationId') organizationId: string,
    @Param('groupId') groupId: string,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    const invoices = await this.revstackInvoiceService.getOrganizationInvoices(
      organizationId,
      queryInput,
      groupId,
    );
    return successResponse(invoices, {
      message: 'Invoices retrieved successfully',
    });
  }

  @Put(':invoiceId')
  @ApiOperation({ summary: 'Update Invoice' })
  @ApiOkResponse({ description: 'Invoice updated successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  async updateInvoice(
    @Param('invoiceId') invoiceId: string,
    @Body() invoiceData: UpdateInvoiceDto,
  ) {
    const invoice = await this.revstackInvoiceService.updateInvoice(
      invoiceId,
      invoiceData,
    );
    return successResponse(invoice, {
      message: 'Invoice updated successfully',
    });
  }

  @Delete(':invoiceId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({ summary: 'Delete Invoice' })
  @ApiOkResponse({ description: 'Invoice deleted successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  async deleteInvoice(
    @Param('invoiceId') invoiceId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const invoice = await this.revstackInvoiceService.deleteInvoice({
      InvoiceId: invoiceId,
      organizationId,
    });
    return successResponse(invoice, {
      message: 'Invoice deleted successfully',
    });
  }

  @Post(':invoiceId/item')
  @ApiOperation({ summary: 'Add Item to Invoice' })
  @ApiCreatedResponse({ description: 'Item added successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  @ApiBody({ type: CreateInvoiceItemDto })
  async addItemToInvoice(
    @Param('invoiceId') invoiceId: string,
    @Body() itemData: CreateInvoiceItemDto,
  ) {
    const invoice = await this.revstackInvoiceService.addItemToInvoice(
      invoiceId,
      itemData,
    );
    return successResponse(invoice, {
      message: 'Item added successfully',
    });
  }

  @Put(':invoiceId/item')
  @ApiOperation({ summary: 'Update Item in Invoice' })
  @ApiOkResponse({ description: 'Item updated successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  @ApiBody({ type: UpdateInvoiceItemDto })
  async updateItemInInvoice(
    @Param('invoiceId') invoiceId: string,
    @Body() itemData: UpdateInvoiceItemDto,
  ) {
    const invoice = await this.revstackInvoiceService.updateItemInInvoice(
      invoiceId,
      itemData,
    );
    return successResponse(invoice, {
      message: 'Item updated successfully',
    });
  }

  @Delete(':invoiceId/item/:itemId')
  @ApiOperation({ summary: 'Delete Item from Invoice' })
  @ApiOkResponse({ description: 'Item deleted successfully' })
  @ApiNotFoundResponse({ description: 'Item not found' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  @ApiParam({ name: 'itemId', type: String })
  async deleteInvoiceItem(
    @Param('itemId') itemId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    const invoice = await this.revstackInvoiceService.deleteInvoiceItem({
      itemId,
      invoiceId,
    });
    return successResponse(invoice, {
      message: 'Item deleted successfully',
    });
  }

  @Get(':invoiceId/link')
  @ApiOperation({ summary: 'Get Invoice Link' })
  @ApiOkResponse({ description: 'Invoice link retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  async getInvoiceLink(@Param('invoiceId') invoiceId: string) {
    const invoiceLink = await this.revstackInvoiceService.getInvoiceLink(
      invoiceId,
    );
    return successResponse(invoiceLink, {
      message: 'Invoice link retrieved successfully',
    });
  }

  @Get(':invoiceId/activities')
  @ApiOperation({ summary: 'Get Invoice Activities' })
  @ApiOkResponse({ description: 'Invoice activities retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  async getInvoiceActivities(@Param('invoiceId') invoiceId: string) {
    const activities = await this.revstackInvoiceService.getInvoiceActivities(
      invoiceId,
    );
    return successResponse(activities, {
      message: 'Invoice activities retrieved successfully',
    });
  }
}
