import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiSecurity,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { SchoolablePayInvoiceService } from './invoice.service';
import {
  AchieveSchoolInvoiceDto,
  AggregateSchoolInvoiceDto,
  ApproveInvoiceEditRequestDto,
  CreateBulkSchoolablePayK12InvoiceDto,
  CreateSchoolablePayInstalmentInvoiceDto,
  CreateSchoolablePayK12InvoiceDto,
  CreateSchoolablePayOneTimeInvoiceDto,
  CreateSchoolDiscountDto,
  CreateStaffInvoicePermissionDto,
  FetchClassroomInvoicesDto,
  FetchSchoolInvoicePaymentsDto,
  FetchSchoolInvoicesDto,
  ManuallyChargeSchoolInvoiceDto,
  SchoolInvoiceActionsDto,
  SchoolInvoiceAnalyticsDto,
  SchoolInvoicePreferenceDto,
  UpdateSchoolabkePayK12InvoiceDto,
} from '../dto/schoolablepay.invoice.dto';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  AttachClassroomDiscountDto,
  AttachSchoolInvoiceDiscountDto,
} from '../dto/schoolablepay.shared.dto';
import { SchoolAuth } from '../decorator/schoolauth.decorator';
import { InvoiceTaxDiscountResponse } from 'src/core/http/responses/models/invoice.response';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@Controller('app/schoolablepay/invoice')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay invoice')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayInvoiceController {
  constructor(private readonly invoiceService: SchoolablePayInvoiceService) {}

  @Put('/school/discount')
  @ApiBody({
    type: CreateSchoolDiscountDto,
    description: 'Create school discount',
  })
  @ApiResponse({
    type: InvoiceTaxDiscountResponse,
  })
  @ApiOperation({
    summary: 'An endpoint to create school discount',
  })
  async createSchoolDiscount(
    @Body() data: CreateSchoolDiscountDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.createSchoolDiscount(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Put('/one-time')
  @ApiBody({
    type: CreateSchoolablePayOneTimeInvoiceDto,
    description: 'Creates a one time invoice for a school',
  })
  async createOneTimeInvoice(
    @Body() data: CreateSchoolablePayOneTimeInvoiceDto,
  ) {
    const invoice = await this.invoiceService.createOneTimeInvoice(data);
    return successResponse(invoice, {
      message: 'Invoice created successfully.',
    });
  }

  @Get('/school')
  @ApiOperation({
    summary: 'An endpoint to get school invoices.',
  })
  async getSchoolInvoices(
    @SchoolAuth() schoolId: string,
    @Query() query: FetchSchoolInvoicesDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.getSchoolInvoices({
      sessionId: query.sessionId,
      termId: query.termId,
      mode: query.status,
      populate: query.populate,
      queryInput,
    }, schoolId);
    return successResponse(response);
  }

  @Get('/school/single-invoice/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to get school a single invoice for a student.',
  })
  async getSingleSchoolInvoice(
    @SchoolAuth() schoolId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    const response = await this.invoiceService.getSchoolInvoiceById(invoiceId, schoolId);
    return successResponse(response);
  }

  @Get('/:studentId')
  @ApiOperation({
    description: 'Generates student invoices',
  })
  async getStudentInvoices(@Param('studentId') studentId: string) {
    const students = await this.invoiceService.getStudentInvoices(studentId);
    return successResponse(students);
  }

  @Put('/instalment')
  @ApiOperation({
    description: 'Create instalment invoice payment',
  })
  @ApiBody({
    type: CreateSchoolablePayInstalmentInvoiceDto,
    description: 'Payload for instalment invoice',
  })
  async createInstalmentInvoice(
    @Body() data: CreateSchoolablePayInstalmentInvoiceDto,
  ) {
    const invoice = await this.invoiceService.createInstalmentInvoice(data);
    return successResponse(invoice, {
      message: 'Invoice created successfully.',
    });
  }

  @Get('/pay/:invoiceId')
  @ApiOperation({
    description:
      'This endpoint tries to debit a student and credit the school wallet.',
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  async payForInvoice(@Param('invoiceId') invoiceId: string) {
    const response = await this.invoiceService.payForInvoice(invoiceId);
    return successResponse(response, {
      message: 'Invoice paid for successfully.',
    });
  }

  @Put('/attach/discount')
  @ApiOperation({
    description: 'Attach discount to a product or group',
  })
  @ApiBody({
    type: AttachSchoolInvoiceDiscountDto,
  })
  async attachProductDiscount(
    @Body() data: AttachSchoolInvoiceDiscountDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.attachDiscount(data, schoolId);
    return successResponse(response, {
      message: 'Discount attached successfully.',
    });
  }

  @Delete('/remove/discount/:attachmentId')
  @ApiParam({
    type: String,
    name: 'attachmentId',
  })
  @ApiOperation({
    description: 'Removes discount attached to a group or classroom',
  })
  async removeAttachment(
    @Param('attachmentId') attachmentId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.removeDiscountAttachment(
      attachmentId,
      schoolId,
    );
    return successResponse(response, {
      message: 'Discount attachment removed successfully.',
    });
  }

  @Put('/classroom/attach/discount')
  @ApiOperation({
    summary: 'An endpoint to attach discount to a classroom',
  })
  @ApiBody({
    type: AttachClassroomDiscountDto,
  })
  async attachDiscount(
    @Body() data: AttachClassroomDiscountDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.attachClassroomDiscount(
      data,
      schoolId,
    );
    return successResponse(response, {
      message: 'Classroom discount attached successfully.',
    });
  }

  @Get('/classroom/:classroomId/discounts')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    summary: 'An endpoint to list discounts for a classroom',
  })
  async listClassroomDiscounts(
    @Param('classroomId') classroomId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.listClassroomDiscounts(
      {
        queryInput,
        classroomId,
      },
      schoolId,
    );
    return successResponse(response);
  }

  @Delete('/remove/classroom/discount/:id')
  @ApiParam({
    type: String,
    name: 'id',
  })
  @ApiOperation({
    description: 'Removes discount attached to a classroom',
  })
  async removeClassroomDiscount(
    @Param('id') id: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.removeClassroomDiscount(
      id,
      schoolId,
    );
    return successResponse(response, {
      message: 'Classroom Discount removed successfully.',
    });
  }

  @Post('/classroom')
  @ApiBody({
    type: CreateSchoolablePayK12InvoiceDto,
  })
  @ApiOperation({
    summary: 'An endpoint to generate classroom invoice',
  })
  async generateClassroomInvoice(
    @Body() data: CreateSchoolablePayK12InvoiceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.generateClassroomInvoice(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/classroom/bulk')
  @ApiBody({
    type: CreateBulkSchoolablePayK12InvoiceDto,
  })
  @ApiOperation({
    summary: 'An endpoint to generate a bulk classroom invoice',
  })
  async generateBulkClassroomInvoice(
    @Body() data: CreateBulkSchoolablePayK12InvoiceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.generateBulkClassroomInvoice(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/product/:productId')
  @ApiParam({
    type: String,
    name: 'productId',
  })
  @ApiOperation({
    summary: 'An endpoint to list invoices by product ID',
  })
  async listInvoiceByProductId(
    @Param('productId') productId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.listInvoiceByProductId(
      productId,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/classroom/:invoiceId')
  @ApiBody({
    type: UpdateSchoolabkePayK12InvoiceDto,
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to update a classroom invoice',
  })
  async updateClassroomInvoice(
    @Body() data: UpdateSchoolabkePayK12InvoiceDto,
    @Param('invoiceId') invoiceId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.updateClassroomInvoice(
      data,
      invoiceId,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/classroom/:classroomId/invoices')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    summary:
      'An endpoint to list all invoices for a classroom. Considering session or term',
  })
  async listClassroomInvoices(
    @Param('classroomId') classroomId: string,
    @Query() query: FetchClassroomInvoicesDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.listClassroomInvoices(
      {
        queryInput,
        classroomId,
        sessionId: query.sessionId,
        termId: query.termId,
      },
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/staff-permission')
  @ApiBody({
    type: CreateStaffInvoicePermissionDto,
  })
  @ApiOperation({
    summary: 'An endpoint to update or create staff permission for an invoice',
  })
  async staffInvoicePermission(
    @Body() data: CreateStaffInvoicePermissionDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.staffInvoicePermission(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/approve-edit-request')
  @ApiBody({
    type: ApproveInvoiceEditRequestDto,
  })
  @ApiOperation({
    summary: 'An endpoint to approve an invoice edit request',
  })
  async approveInvoiceEditRequest(
    @Body() data: ApproveInvoiceEditRequestDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.approveInvoiceEditRequest(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/archive')
  @ApiBody({
    type: AchieveSchoolInvoiceDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to archive an invoice and can only be done by anyone authorized.',
  })
  async achieveK12SchoolInvoice(
    @Body() data: AchieveSchoolInvoiceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.achieveK12SchoolInvoice(
      data,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/pdf/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to generate pdf for an invoice',
  })
  async generateInvoicePdf(@Param('invoiceId') invoiceId: string) {
    const response = await this.invoiceService.generateInvoicePdf(invoiceId);
    return successResponse(response);
  }

  @Get('/student/:studentId')
  @ApiParam({
    type: String,
    name: 'studentId',
  })
  @ApiOperation({
    summary:
      'An endpoint to list invoice by student. Considering session or term',
  })
  async listStudentInvoiceBySessionOrTerm(
    @Param('studentId') studentId: string,
    @Query() query: FetchClassroomInvoicesDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response =
      await this.invoiceService.listStudentInvoiceBySessionOrTerm(
        {
          queryInput,
          studentId,
          sessionId: query.sessionId,
          termId: query.termId,
        },
        schoolId,
      );
    return successResponse(response);
  }

  @Post('/aggregate')
  @ApiBody({
    type: AggregateSchoolInvoiceDto,
  })
  @ApiOperation({
    summary: 'An endpoint to aggregate total invoice for a school.',
  })
  async aggregateInvoice(
    @Body() data: AggregateSchoolInvoiceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.aggregateInvoice(data, schoolId);
    return successResponse(response);
  }

  @Get('/paid-transactions/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch all transactions that paid for an invoice.',
  })
  async getTransactionOnPaidInvoice(
    @Param('invoiceId') invoiceId: string,
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.getTransactionOnPaidInvoice(
      {
        invoiceId,
        queryInput,
      },
      schoolId,
    );
    return response;
  }

  @Get('/analytics')
  @ApiQuery({
    type: String,
    name: 'sessionId',
    required: false,
  })
  @ApiQuery({
    type: String,
    name: 'termId',
    required: false,
  })
  @ApiOperation({
    summary: 'An endpoint to fetch all transactions that paid for an invoice.',
  })
  async getInvoiceAnalytics(
    @Query() query: SchoolInvoiceAnalyticsDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.getInvoiceAnalytics(
      query,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/classroom/:classroomId/students/invoices')
  @ApiParam({
    type: String,
    name: 'classroomId',
  })
  @ApiOperation({
    summary:
      'An endpoint to fetch all invoices for a classroom. It would zip all the invoices and return a downloadable zip file.',
  })
  async generateClassroomInvoicePdf(
    @Param('classroomId') classroomId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.generateClassroomInvoicePdf(
      classroomId,
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/trigger-debt-reminder')
  @ApiOperation({
    summary:
      'An endpoint to trigger debt reminder to parents for the school requesting.',
  })
  async triggerK12InvoiceDebtReminder(@SchoolAuth() schoolId: string) {
    const response = await this.invoiceService.triggerK12InvoiceDebtReminder(
      schoolId,
    );
    return successResponse(response);
  }

  @Get('/session-term/invoices')
  @ApiOperation({
    summary:
      'An endpoint to list all invoices for a classroom. Considering session or term',
  })
  async listInvoicesBySessionOrTerm(
    @Query() query: FetchClassroomInvoicesDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.listInvoicesBySessionOrTerm(
      {
        queryInput,
        sessionId: query.sessionId,
        termId: query.termId,
      },
      schoolId,
    );
    return successResponse(response);
  }

  @Post('/preference/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiBody({
    type: SchoolInvoicePreferenceDto,
  })
  @ApiOperation({
    summary: 'An endpoint to set invoice preference.',
  })
  async setInvoicePreference(
    @Param('invoiceId') invoiceId: string,
    @Body() data: SchoolInvoicePreferenceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.setInvoicePreference({
      invoiceId,
      data,
    }, schoolId);
    return successResponse(response);
  }

  @Get('/preference/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to get invoice preference.',
  })
  async getInvoicePreference(
    @Param('invoiceId') invoiceId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.getInvoicePreference(invoiceId, schoolId);
    return successResponse(response);
  }

  @Patch('/actions/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiBody({
    type: SchoolInvoiceActionsDto,
  })
  @ApiOperation({
    summary: 'An endpoint for invoice actions.',
  })
  async invoiceActions(
    @Param('invoiceId') invoiceId: string,
    @Body() actions: SchoolInvoiceActionsDto,
  ) {
    const response = await this.invoiceService.invoiceActions(invoiceId, actions);
    return successResponse(response);
  }

  @Post('/mark-as-paid/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
  })
  @ApiOperation({
    summary: 'An endpoint to manually mark an invoice as paid without creating a transaction.',
  })
  async markInvoiceAsPaid(
    @Param('invoiceId') invoiceId: string,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.markInvoiceAsPaid(invoiceId, schoolId);
    return successResponse(response);
  }

  @Post('/manually-charge-family')
  @ApiBody({
    type: ManuallyChargeSchoolInvoiceDto,
  })
  @ApiOperation({
    summary: 'An endpoint to manually charge a family wallet for invoice payment.',
  })
  async manuallyChargeK12Invoice(
    @Body() data: ManuallyChargeSchoolInvoiceDto,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.invoiceService.manuallyChargeK12Invoice(data, schoolId);
    return successResponse(response);
  }

  @Get('/school/invoice/payments')
  @ApiOperation({
    summary:
      'An endpoint to list all or specific invoice payments for a school.',
  })
  async listInvoicesSchoolInvoicePayments(
    @Query() query: FetchSchoolInvoicePaymentsDto,
    @SchoolAuth() schoolId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.invoiceService.getSchoolInvoicePayments(
      {
        queryInput,
        invoiceId: query.invoiceId,
      },
      schoolId,
    );
    return response;
  }
}
