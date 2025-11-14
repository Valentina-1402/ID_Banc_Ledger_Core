import {
  UseGuards,
  UseFilters,
  Controller,
  Get,
  Param,
  Body,
  Delete,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { OrganizationMemberGuard } from 'src/core/guards/organization-member.guard';
import { RevstackInvoiceService } from './invoice.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  CreateTaxDiscountDto,
  UpdateTaxDiscountDto,
} from 'src/domain/invoice/dto/invoice-tax-discount.dto';
import {
  InvoiceNumberResponse,
  InvoiceResponse,
} from 'src/core/http/responses/models/invoice.response';
import { CreateRevstackRecurringInvoiceDTO } from './dto/index.dto';
import { AddCommentToInvoiceDto } from 'src/domain/invoice/dto/invoice-comment.dto';

@ApiBearerAuth()
@ApiTags('Revstack Invoice utils')
@UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization/:organizationId/invoices-utils')
export class RevstackDiscountsTaxesController {
  constructor(
    private readonly revstackInvoiceService: RevstackInvoiceService,
  ) {}

  @Get('/taxes')
  @ApiOperation({ summary: 'Get Taxes' })
  @ApiOkResponse({ description: 'Taxes retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Taxes not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getTaxes(@Param('organizationId') organizationId: string) {
    const taxes = await this.revstackInvoiceService.getAllTax(organizationId);
    return successResponse(taxes, {
      message: 'Taxes retrieved successfully',
    });
  }

  @Get('/discounts')
  @ApiOperation({ summary: 'Get Discounts' })
  @ApiOkResponse({ description: 'Discounts retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Discounts not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getDiscounts(@Param('organizationId') organizationId: string) {
    const discounts = await this.revstackInvoiceService.getAllDiscount(
      organizationId,
    );
    return successResponse(discounts, {
      message: 'Discounts retrieved successfully',
    });
  }

  @Get('discount-tax/:taxId')
  @ApiOperation({ summary: 'Get Tax/Discount by Id' })
  @ApiOkResponse({ description: 'Tax/Discount retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Tax/Discount not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getTaxDiscountById(
    @Param('taxId') taxId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const tax = await this.revstackInvoiceService.getTaxDiscountById(
      taxId,
      organizationId,
    );
    return successResponse(tax, {
      message: 'Tax/Discount retrieved successfully',
    });
  }

  @Delete('discount-tax/:taxId')
  @ApiOperation({ summary: 'Delete Tax/Discount' })
  @ApiOkResponse({ description: 'Tax/Discount deleted successfully' })
  @ApiNotFoundResponse({ description: 'Tax/Discount not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async deleteTaxDiscount(
    @Param('taxId') taxId: string,
    @Param('organizationId') organizationId: string,
  ) {
    const tax = await this.revstackInvoiceService.deleteTaxDiscount({
      taxId,
      organizationId,
    });
    return successResponse(tax, {
      message: 'Tax/Discount deleted successfully',
    });
  }

  @Post('discount-tax')
  @ApiOperation({ summary: 'Create Tax/Discount' })
  @ApiCreatedResponse({ description: 'Tax/Discount created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: CreateTaxDiscountDto })
  async createTaxDiscount(
    @Param('organizationId') organizationId: string,
    @Body() taxDiscountData: CreateTaxDiscountDto,
  ) {
    const tax = await this.revstackInvoiceService.createTaxDiscount({
      ...taxDiscountData,
      organizationId,
    });
    return successResponse(tax, {
      message: 'Tax/Discount created successfully',
    });
  }

  @Put('discount-tax/:taxId')
  @ApiOperation({ summary: 'Update Tax/Discount' })
  @ApiOkResponse({ description: 'Tax/Discount updated successfully' })
  @ApiNotFoundResponse({ description: 'Tax/Discount not found' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: UpdateTaxDiscountDto })
  async updateTaxDiscount(
    @Param('taxId') taxId: string,
    @Param('organizationId') organizationId: string,
    @Body() taxDiscountData: UpdateTaxDiscountDto,
  ) {
    const tax = await this.revstackInvoiceService.updateTaxDiscount(
      taxDiscountData,
      taxId,
    );
    return successResponse(tax, {
      message: 'Tax/Discount updated successfully',
    });
  }
  @Get('/generate-number')
  @ApiOperation({ summary: 'Generate Invoice Number' })
  @ApiOkResponse({ description: 'Invoice number generated successfully' })
  @ApiResponse({
    type: InvoiceNumberResponse,
  })
  @ApiParam({ name: 'organizationId', type: String })
  async generateInvoiceNumber(@Param('organizationId') organizationId: string) {
    const invoiceNumber =
      await this.revstackInvoiceService.generateInvoiceNumber(organizationId);
    return successResponse(invoiceNumber, {
      message: 'Invoice number generated successfully',
    });
  }

  @Get('repeat-periods')
  @ApiOperation({ summary: 'Get Repeat Periods' })
  @ApiOkResponse({ description: 'Repeat Periods retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Repeat Periods not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getRepeatPeriods() {
    const repeatPeriods = await this.revstackInvoiceService.getRepeatPeriods();
    return successResponse(repeatPeriods, {
      message: 'Repeat Periods retrieved successfully',
    });
  }

  @Get('payable/:customerId')
  @ApiOperation({ summary: 'Get Payable Invoices for a customer' })
  @ApiOkResponse({ description: 'Payable Invoices retrieved successfully' })
  @ApiNotFoundResponse({ description: 'Payable Invoices not found' })
  @ApiParam({ name: 'organizationId', type: String })
  async getPayableInvoices(@Param('customerId') customerId: string) {
    const invoices = await this.revstackInvoiceService.getPayableInvoices(
      customerId,
    );
    return successResponse(invoices, {
      message: 'Payable Invoices retrieved successfully',
    });
  }

  @Post('recurring')
  @ApiOperation({ summary: 'Create Invoice and Set Recurring' })
  @ApiCreatedResponse({ description: 'Invoice created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({
    type: CreateRevstackRecurringInvoiceDTO,
    description: 'Create Recurring Invoice Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async createInvoiceRecurring(
    @Param('organizationId') organizationId: string,
    @Body() invoiceData: CreateRevstackRecurringInvoiceDTO,
  ) {
    const invoice = await this.revstackInvoiceService.createInvoiceRecurring({
      ...invoiceData,
      organizationId,
    });
    return successResponse(invoice, {
      message: 'Invoice created successfully',
    });
  }

  @Put('comment')
  @ApiOperation({ summary: 'Add Comment to Invoice' })
  @ApiOkResponse({ description: 'Comment added successfully' })
  @ApiNotFoundResponse({ description: 'Invoice not found' })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({
    type: AddCommentToInvoiceDto,
    description: 'Add Comment to Invoice Input',
  })
  async addCommentToInvoice(
    @Param('organizationId') organizationId: string,
    @Body() commentData: AddCommentToInvoiceDto,
  ) {
    const comment = await this.revstackInvoiceService.addCommentToInvoice(
      commentData,
    );
    return successResponse(comment, {
      message: 'Comment added successfully',
    });
  }

  @Delete(':invoiceId/comment/:commentId')
  @ApiOperation({ summary: 'Delete Comment from Invoice' })
  @ApiOkResponse({ description: 'Comment deleted successfully' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'commentId', type: String })
  @ApiParam({ name: 'invoiceId', type: String })
  async deleteCommentFromInvoice(
    @Param('commentId') commentId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    const comment = await this.revstackInvoiceService.removeCommentFromInvoice({
      commentId,
      invoiceId,
    });
    return successResponse(comment, {
      message: 'Comment deleted successfully',
    });
  }
}
