import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { InvoiceRepeatPeriods, InvoiceService } from './invoice.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { AuditLog } from '../audit-log/audit-log.decorator';
import {
  AuditAuth,
  AuditLogEvents,
  AuditLogOutcomes,
} from '../audit-log/audit-log.constants';
import { RequestWithAuthUser } from 'src/core/types/models/auth.representation';
import {
  InvoiceNumberResponse,
  InvoiceResponse,
  InvoiceLinkResponse,
  InvoiceActivityResponse,
  InvoiceTaxDiscountResponse,
  DeleteTaxDiscountResponse,
} from 'src/core/http/responses/models/invoice.response';
import { InvoiceItemService } from './services/invoice-item.service';
import { InvoiceCommentService } from './services/invoice-comment.service';
import {
  CreateInvoiceItemDto,
  UpdateInvoiceItemDto,
  DeleteInvoiceItemDto,
} from './dto/invoice-item.dto';
import {
  AddCommentToInvoiceDto,
  DeleteCommentDto,
} from './dto/invoice-comment.dto';
import {
  CreateInvoiceAndSetRecurringDto,
  DeleteInvoiceDto,
  UpdateInvoiceDto,
  CreateInvoiceDto,
} from './dto/invoice.dto';
import { InvoiceTaxDiscountService } from './services/invoice-tax-discount.service';
import {
  CreateTaxDiscountDto,
  DeleteTaxDiscountDto,
  UpdateTaxDiscountDto,
} from './dto/invoice-tax-discount.dto';
import { FilterQueryOrder } from 'src/core/types/types';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('invoice')
@ApiTags('invoice')
@ApiBearerAuth()
@ApiBasicAuth()
export class InvoiceController {
  constructor(
    private readonly invoiceService: InvoiceService,
    private readonly invoiceItemService: InvoiceItemService,
    private readonly invoiceCommentService: InvoiceCommentService,
    private readonly invoiceTaxDiscountService: InvoiceTaxDiscountService,
  ) {}

  @Get('/generate-number/:orgId')
  @ApiParam({
    type: String,
    name: 'orgId',
    example: 'aba5ade1-a76a-4112-b6e5-77c9dcd61893',
    description: 'A registered organization ID',
  })
  @ApiResponse({
    type: InvoiceNumberResponse,
  })
  async getInvoiceNumber(@Param('orgId') organizationId: string) {
    try {
      const invoiceNumber = await this.invoiceService.getInvoiceNumber(
        organizationId,
      );
      return successResponse({ invoiceNumber });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/taxes/:orgId')
  @ApiParam({
    type: String,
    name: 'orgId',
    example: 'aba5ade1-a76a-4112-b6e5-77c9dcd61893',
    description: 'A valid org ID',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  async getTaxes(@Param('orgId') organizationId: string) {
    try {
      const tax = await this.invoiceTaxDiscountService.getAllTax(
        organizationId,
      );
      return successResponse({ tax });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/discounts/:orgId')
  @ApiParam({
    type: String,
    name: 'orgId',
    example: 'aba5ade1-a76a-4112-b6e5-77c9dcd61893',
    description: 'A valid org ID',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  async getOrgDiscounts(@Param('orgId') organizationId: string) {
    try {
      const discounts = await this.invoiceTaxDiscountService.getAllDiscount(
        organizationId,
      );
      return successResponse({ discounts });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/discount-tax/:Id')
  @ApiParam({
    type: String,
    name: 'Id',
    example: 'f13b322b-f11f-4623-8a48-40d155eeffe7',
    description: 'A valid org Tax or Discount ID',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  async getSingleOrgTaxOrDiscount(@Param('Id') Id: string) {
    try {
      const tax = await this.invoiceTaxDiscountService.findById(Id);
      return successResponse(tax);
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Delete('/discount-tax')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description:
        'Removed a tax or discount record from organization invoicing',
    };
  })
  @ApiBody({
    type: DeleteTaxDiscountDto,
    description: 'Delete tax or discount input',
  })
  @ApiResponse({
    type: DeleteTaxDiscountResponse,
  })
  async deleteTaxById(@Body() data: DeleteTaxDiscountDto) {
    try {
      await this.invoiceTaxDiscountService.deleteById(data);
      return successResponse(
        { deleted: true },
        {
          message: 'Record deleted successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Put('/discount-tax')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description:
        'Created a tax or discount record for organization invoicing',
    };
  })
  @ApiBody({
    type: CreateTaxDiscountDto,
    description: 'Create tax or discount input',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  async createTaxForOrg(
    @Body() data: CreateTaxDiscountDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const response = await this.invoiceTaxDiscountService.create(
        data,
        req.user.userId,
      );
      return successResponse(response);
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Post('/discount-tax/:Id')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Updated a tax record for organization invoicing',
    };
  })
  @ApiParam({
    type: String,
    name: 'Id',
  })
  @ApiBody({
    type: UpdateTaxDiscountDto,
    description: 'Update tax or discount input',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  async updateTaxForOrg(
    @Body() data: UpdateTaxDiscountDto,
    @Param('Id') Id: string,
  ) {
    try {
      const updated = await this.invoiceTaxDiscountService.update(data, Id);
      return successResponse(
        { updated },
        {
          message: 'Record updated successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/repeat-periods')
  async getInvoiceRepeatPeriods() {
    try {
      const repeatPeriods = Object.values(InvoiceRepeatPeriods).map(
        (record) => {
          return {
            name: record,
          };
        },
      );
      return successResponse({ repeatPeriods });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/payables/:customerId')
  @ApiParam({
    type: String,
    name: 'customerId',
    description: 'A valid organization or user ID',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async getPayables(@Param('customerId') customerId: string) {
    try {
      const payables = await this.invoiceService.getPayableInvoices(customerId);
      return successResponse({ payables });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/all/:orgId')
  @ApiParam({
    type: String,
    name: 'orgId',
    description: 'A valid organization ID',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'pageNumber', required: false, type: Number })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: Object.values(FilterQueryOrder),
  })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  async getInvoices(
    @Param('orgId') orgId: string,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(paginationQuery);
    try {
      const response = await this.invoiceService.getAllInvoice(
        orgId,
        queryInput,
      );
      return successResponse(response);
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Put('/recurring')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICE_CREATION,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Recurring Invoice was created successfully',
    };
  })
  @ApiBody({
    type: CreateInvoiceAndSetRecurringDto,
    description: 'Create Recurring Invoice Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async createRecurringInvoice(
    @Body() data: CreateInvoiceAndSetRecurringDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const invoice = await this.invoiceService.createRecurringInvoice(
        data,
        req.user.userId,
      );

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: 'Recurring Invoice was created',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice was created successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Put('/comment')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Comment was added to invoice',
    };
  })
  @ApiBody({
    type: AddCommentToInvoiceDto,
    description: 'Add comment to invoice Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async addCommentToInvoice(
    @Body() data: AddCommentToInvoiceDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const { invoice, comment } =
        await this.invoiceCommentService.addCommentToInvoice(data);

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: '"' + comment + '" Comment added to invoice',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Comment added successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Delete('/comment')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Comment was removed from invoice',
    };
  })
  @ApiBody({
    type: DeleteCommentDto,
    description: 'Remove comment from invoice Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async removeCommentFromInvoice(
    @Body() data: DeleteCommentDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const { invoice, comment } =
        await this.invoiceCommentService.removeCommentFromInvoice(data);

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: '"' + comment + '" Comment removed from invoice',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Comment removed successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Put('/item/:invoiceId')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Added an item to invoice',
    };
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiBody({
    type: CreateInvoiceItemDto,
    description: 'Create invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async addItemToInvoice(
    @Body() data: CreateInvoiceItemDto,
    @Request() req: RequestWithAuthUser,
    @Param('invoiceId') invoiceId: string,
  ) {
    try {
      const { invoice } = await this.invoiceItemService.addItemToInvoice(
        invoiceId,
        data,
      );

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: 'Added an item to this invoice',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice item added successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Post('/item/:invoiceId')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Updated an invoice item',
    };
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiBody({
    type: UpdateInvoiceItemDto,
    description: 'Update invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async updateInvoiceItem(
    @Body() data: UpdateInvoiceItemDto,
    @Request() req: RequestWithAuthUser,
    @Param('invoiceId') invoiceId: string,
  ) {
    try {
      const { invoice, itemDetails } =
        await this.invoiceItemService.updateItemInInvoice(invoiceId, data);
      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: `Updated item "${itemDetails}" within this invoice`,
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice item updated successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Delete('/item')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Removed an invoice item',
    };
  })
  @ApiBody({
    type: DeleteInvoiceItemDto,
    description: 'Delete invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async deleteInvoiceItem(
    @Body() data: DeleteInvoiceItemDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const invoice = await this.invoiceItemService.deleteInvoiceItemById(data);

      await this.invoiceService.addInvoiceActivity({
        invoiceId: data.invoiceId,
        activity: 'Deleted an invoice item',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice item deleted successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/link/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiResponse({
    type: InvoiceLinkResponse,
  })
  async getInvoiceLink(@Param('invoiceId') invoiceId: string) {
    try {
      const invoiceLink = await this.invoiceService.findInvoiceLinkById(
        invoiceId,
      );

      return successResponse({ link: invoiceLink });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/activities/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiResponse({
    type: InvoiceActivityResponse,
  })
  async getInvoiceActivities(@Param('invoiceId') invoiceId: string) {
    try {
      const activities: any = await this.invoiceService.getInvoiceActivities(
        invoiceId,
      );
      return successResponse({ activities });
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Get('/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async getInvoice(@Param('invoiceId') invoiceId: string) {
    try {
      const invoice = await this.invoiceService.findInvoiceById(invoiceId);
      return successResponse(
        await this.invoiceService.getPrettyInvoiceData(invoice),
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Delete('/')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Removed an invoice created',
    };
  })
  @ApiBody({
    type: DeleteInvoiceDto,
    description: 'Delete invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async deleteInvoice(
    @Body() data: DeleteInvoiceDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const { invoice } = await this.invoiceService.deleteInvoiceById(data);

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: 'Deleted this invoice',
        userId: req.user.userId,
      });

      return successResponse(
        { deleted: true },
        {
          message: 'Invoice deleted successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Post('/:invoiceId')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICING,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Invoice was updated',
    };
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  @ApiBody({
    type: UpdateInvoiceDto,
    description: 'Update invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async updateInvoice(
    @Body() data: UpdateInvoiceDto,
    @Request() req: RequestWithAuthUser,
    @Param('invoiceId') invoiceId: string,
  ) {
    try {
      const invoice = await this.invoiceService.updateInvoice(invoiceId, data);

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: 'Updated this invoice',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice updated successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }

  @Put('/')
  @AuditLog(AuditAuth.JWT, () => {
    return {
      event: AuditLogEvents.INVOICE_CREATION,
      outcome: AuditLogOutcomes.SUCCESS,
      description: 'Invoice was created successfully',
    };
  })
  @ApiBody({
    type: CreateInvoiceDto,
    description: 'Create invoice Item Input',
  })
  @ApiResponse({
    type: InvoiceResponse,
  })
  async createInvoice(
    @Body() data: CreateInvoiceDto,
    @Request() req: RequestWithAuthUser,
  ) {
    try {
      const invoice = await this.invoiceService.createInvoice(
        data,
        req.user.userId,
      );

      await this.invoiceService.addInvoiceActivity({
        invoiceId: invoice.id,
        activity: 'Invoice was created',
        userId: req.user.userId,
      });

      return successResponse(
        { invoice: await this.invoiceService.getPrettyInvoiceData(invoice) },
        {
          message: 'Invoice was created successfully',
        },
      );
    } catch (e) {
      throw new BadRequestException(e.description ?? e.message);
    }
  }
}
