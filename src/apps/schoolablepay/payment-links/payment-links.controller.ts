import { Body, Controller, Delete, Get, Param, Post, Put, Query, UploadedFiles, UseFilters, UseInterceptors } from "@nestjs/common";
import { ApiTags, ApiSecurity, ApiBody, ApiOperation, ApiConsumes, ApiParam, ApiResponse } from "@nestjs/swagger";
import { BaseAppExceptionsFilter } from "src/core/exceptions";
import { SchoolablePayPaymentLinkService } from "./payment-links.service";
import { successResponse } from "src/core/http/responses/common.response";
import { AttachPaymentLinkToLittleOrgDto, ChangePaymentLinkOrderStatusDto, ChargePaymentLinkOrderDto, CreatePaymentLinkDto, CreatePaymentLinkGroupDto, CreatePaymentLinkOrderDto, CreatePaymentLinkProductDto, FetchSchoolPaymentLinkOrdersDto, FetchSchoolPaymentLinkProductGroupsDto, FetchSchoolPaymentLinkProductsDto, FetchSchoolPaymentLinksDto, FetchSchoolPaymentLinkTransactionsDto, UpdatePaymentLinkDto, UpdatePaymentLinkProductDto } from "./dto";
import { SchoolAuth } from "../decorator/schoolauth.decorator";
import { FilesInterceptor } from "@nestjs/platform-express";
import { HttpResourceQuery } from "src/core/utils/paginator/query-dto";
import { PaymentLinkOrderSingleResponse, PaymentLinkOrdersResponse, PaymentLinkProductsResponse, PaymentLinkResponse, PaymentLinkTransactionsResponse } from "./dto/response";

@Controller('app/schoolablepay/payment-link')
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('SchoolablePay Payment Links')
@ApiSecurity({
  'x-api-key': [],
})
export class SchoolablePayPaymentLinkController {
    constructor(private readonly schoolablePayPaymentLinkService: SchoolablePayPaymentLinkService) {}

    @Post('/create')
    @ApiBody({
      type: CreatePaymentLinkDto,
    })
    @ApiOperation({
      summary: 'An endpoint to create a payment link for SchoolablePay',
      description: 'This endpoint creates a payment link for SchoolablePay',
      operationId: 'createPaymentLink',
    })
    @UseInterceptors(FilesInterceptor('files'))
    @ApiConsumes('multipart/form-data', 'application/json')
    async createPaymentLink(
      @Body() data: CreatePaymentLinkDto,
      @SchoolAuth() schoolId: string,
      @UploadedFiles() files ?: Array<Express.Multer.File>,
    ) {
        const response = await this.schoolablePayPaymentLinkService.createPaymentLink(data, schoolId, files);
        return successResponse(response);
    }

    @Get('/list')
    @ApiOperation({
      summary: 'An endpoint to list all payment links for SchoolablePay',
      description: 'This endpoint lists all payment links for SchoolablePay',
      operationId: 'listPaymentLinks',
    })
    async listPaymentLinks(
      @SchoolAuth() schoolId: string,
      @Query() query: FetchSchoolPaymentLinksDto
    ) {
        const queryInput = HttpResourceQuery.extractQuery(query);
        const response = await this.schoolablePayPaymentLinkService.getSchoolPaymentLinks({
          queryInput,
          classroomId: query.classroomId,
          sessionId: query.sessionId,
          termId: query.termId,
        }, schoolId);
        return successResponse(response);
    }

    @Get('/:paymentLinkId')
    @ApiParam({
      name: 'paymentLinkId',
      description: 'The ID of the payment link to retrieve',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to retrieve a payment link for SchoolablePay',
      description: 'This endpoint retrieves a payment link for SchoolablePay',
      operationId: 'getPaymentLink',
    })
    @ApiResponse({
      type: PaymentLinkResponse,
    })
    async getPaymentLink(
      @Param('paymentLinkId') paymentLinkId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.getPaymentLink(paymentLinkId);
        return successResponse(response);
    }

    @Post('/update/:paymentLinkId')
    @ApiBody({
      type: UpdatePaymentLinkDto,
    })
    @ApiParam({
      name: 'paymentLinkId',
      description: 'The ID of the payment link to update',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to update a payment link for SchoolablePay',
      description: 'This endpoint updates a payment link for SchoolablePay',
      operationId: 'updatePaymentLink',
    })
    async updatePaymentLink(
      @Param('paymentLinkId') paymentLinkId: string,
      @Body() data: UpdatePaymentLinkDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.updatePaymentLink(paymentLinkId, data, schoolId);
        return successResponse(response);
    }

    @Delete('/delete/:paymentLinkId')
    @ApiParam({
      name: 'paymentLinkId',
      description: 'The ID of the payment link to delete',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to delete a payment link for SchoolablePay',
      description: 'This endpoint deletes a payment link for SchoolablePay',
      operationId: 'deletePaymentLink',
    })
    async deletePaymentLink(
      @Param('paymentLinkId') paymentLinkId: string,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.deletePaymentLink(paymentLinkId, schoolId);
        return successResponse(response);
    }

    @Post('/attach-to-little-org')
    @ApiBody({
      type: AttachPaymentLinkToLittleOrgDto,
    })
    @ApiOperation({
      summary: 'An endpoint to attach a payment link to a Little organization',
      description: 'This endpoint attaches a payment link to a Little organization',
      operationId: 'attachPaymentLinkToLittleOrganization',
    })
    async attachPaymentLinkToLittleOrganization(  
      @Body() data: AttachPaymentLinkToLittleOrgDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.attachPaymentLinkToLittleOrganizations(data, schoolId);
        return successResponse(response);
    }

    @Post('/create/product-group')
    @ApiBody({
      type: CreatePaymentLinkGroupDto,
    }) 
    @ApiOperation({
      summary: 'An endpoint to create a payment link group for SchoolablePay',
      description: 'This endpoint creates a payment link group for SchoolablePay',
      operationId: 'createPaymentLinkGroup',
    })
    async createPaymentLinkGroup(
      @Body() data: CreatePaymentLinkGroupDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.createProductGroup(data, schoolId);
        return successResponse(response);
    }

    @Get('/list/product-groups')
    @ApiOperation({
      summary: 'An endpoint to list all payment link groups for SchoolablePay',
      description: 'This endpoint lists all payment link groups for SchoolablePay',
      operationId: 'listPaymentLinkGroups',
    })
    async listPaymentLinkGroups(
      @SchoolAuth() schoolId: string,
      @Query() query: FetchSchoolPaymentLinkProductGroupsDto
    ) {
        const response = await this.schoolablePayPaymentLinkService.getProductGroups({
          paymentLinkId: query.paymentLinkId,
          queryInput: HttpResourceQuery.extractQuery(query),
        }, schoolId);
        return successResponse(response);
    }

    @Post('/create/product')
    @ApiBody({
      type: CreatePaymentLinkProductDto,
    })
    @ApiOperation({
      summary: 'An endpoint to create a payment link product for SchoolablePay',
      description: 'This endpoint creates a payment link product for SchoolablePay',
      operationId: 'createPaymentLinkProduct',
    })
    async createPaymentLinkProduct(
      @Body() data: CreatePaymentLinkProductDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.addProductToPaymentLink(data, schoolId);
        return successResponse(response);
    }

    @Delete('/product/:paymentLinkProductId')
    @ApiParam({
      name: 'paymentLinkProductId',
      description: 'The ID of the payment link product to delete',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to delete a payment link product for SchoolablePay',
      description: 'This endpoint deletes a payment link product for SchoolablePay',
      operationId: 'deletePaymentLinkProduct',
    })
    async deletePaymentLinkProduct(
      @Param('paymentLinkProductId') paymentLinkProductId: string,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.removeProductFromPaymentLink(paymentLinkProductId, schoolId);
        return successResponse(response);
    }

    @Put('/product/update/:paymentLinkProductId')
    @ApiParam({
      name: 'paymentLinkProductId',
      description: 'The ID of the payment link product to update',
      required: true,
      type: String,
    })
    @ApiBody({
      type: UpdatePaymentLinkProductDto,
    })
    @ApiOperation({
      summary: 'An endpoint to update a payment link product for SchoolablePay',
      description: 'This endpoint updates a payment link product for SchoolablePay',
      operationId: 'updatePaymentLinkProduct',
    })
    async updatePaymentLinkProduct(
      @Param('paymentLinkProductId') paymentLinkProductId: string,
      @Body() data: UpdatePaymentLinkProductDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.updatePaymentLinkProduct(paymentLinkProductId, data, schoolId);
        return successResponse(response);
    }

    @Get('list/products')
    @ApiOperation({
      summary: 'An endpoint to list all payment link products for SchoolablePay',
      description: 'This endpoint lists all payment link products for SchoolablePay. Avaliable Joins (school, product, group, paymentLink)',
      operationId: 'listPaymentLinkProducts',
    })
    @ApiResponse({
      type: PaymentLinkProductsResponse,
    })
    async listPaymentLinkProducts(
      @SchoolAuth() schoolId: string,
      @Query() query: FetchSchoolPaymentLinkProductsDto
    ) {
        const response = await this.schoolablePayPaymentLinkService.getPaymentLinkProducts({
          paymentLinkId: query.paymentLinkId,
          queryInput: HttpResourceQuery.extractQuery(query),
          isMandatory: query.isMandatory,
        }, schoolId);
        return successResponse(response);
    }

    @Post('/create/order')
    @ApiBody({
      type: CreatePaymentLinkOrderDto,
    })
    @ApiOperation({
      summary: 'An endpoint to create a payment link order for SchoolablePay',
      description: 'This endpoint creates a payment link order for SchoolablePay',
      operationId: 'createPaymentLinkOrder',
    })
    async createPaymentLinkOrder(
      @Body() data: CreatePaymentLinkOrderDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.createPaymentLinkOrder(data, schoolId);
        return successResponse(response);
    }

    @Get('/list/orders')
    @ApiOperation({
      summary: 'An endpoint to list all payment link orders for SchoolablePay',
      description: 'This endpoint lists all payment link orders for SchoolablePay. Avaliable Joins (school, invoice, classroom, session, term, paymentLink)',
      operationId: 'listPaymentLinkOrders',
    })
    @ApiResponse({
      type: PaymentLinkOrdersResponse,
    })
    async listPaymentLinkOrders(
      @SchoolAuth() schoolId: string,
      @Query() query: FetchSchoolPaymentLinkOrdersDto
    ) {
        const response = await this.schoolablePayPaymentLinkService.getPaymentLinkOrders({
          paymentLinkId: query.paymentLinkId,
          classroomId: query.classroomId,
          sessionId: query.sessionId,
          termId: query.termId,
          status: query.status,
          queryInput: HttpResourceQuery.extractQuery(query),
        }, schoolId);
        return successResponse(response);
    }

    @Get('/order/:paymentLinkOrderId')
    @ApiParam({
      name: 'paymentLinkOrderId',
      description: 'The ID of the payment link order to retrieve',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to retrieve a payment link order for SchoolablePay',
      description: 'This endpoint retrieves a payment link order for SchoolablePay',
      operationId: 'getPaymentLinkOrder',
    })
    @ApiResponse({
      type: PaymentLinkOrderSingleResponse,
    })
    async getPaymentLinkOrder(
      @Param('paymentLinkOrderId') paymentLinkOrderId: string,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.getPaymentLinkOrder(paymentLinkOrderId, schoolId);
        return successResponse(response);
    }

    @Put('/order/update-status')
    @ApiBody({
      type: ChangePaymentLinkOrderStatusDto,
    })
    @ApiOperation({
      summary: 'An endpoint to update the status of a payment link order for SchoolablePay',
      description: 'This endpoint updates the status of a payment link order for SchoolablePay',
      operationId: 'updatePaymentLinkOrderStatus',
    })
    async updatePaymentLinkOrderStatus(
      @Body() data: ChangePaymentLinkOrderStatusDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.updatePaymentLinkOrderStatus(data, schoolId);
        return successResponse(response);
    }

    @Post('/order/pay')
    @ApiBody({
      type: ChargePaymentLinkOrderDto,
    })
    @ApiOperation({
      summary: 'An endpoint to pay for a payment link order for SchoolablePay',
      description: 'This endpoint pays for a payment link order for SchoolablePay',
      operationId: 'chargePaymentLinkOrder',
    })
    async chargePaymentLinkOrder(
      @Body() data: ChargePaymentLinkOrderDto,
      @SchoolAuth() schoolId: string,
    ) {
        const response = await this.schoolablePayPaymentLinkService.chargePaymentLinkOrder(data, schoolId);
        return successResponse(response);
    }

    @Get('/transactions/:paymentLinkId/')
    @ApiParam({
      name: 'paymentLinkId',
      description: 'The ID of the payment link to retrieve transactions for',
      required: true,
      type: String,
    })
    @ApiOperation({
      summary: 'An endpoint to retrieve transactions for a payment link for SchoolablePay',
      description: 'This endpoint retrieves transactions for a payment link for SchoolablePay',
      operationId: 'getPaymentLinkTransactions',
    })
    @ApiResponse({
      type: PaymentLinkTransactionsResponse,
    })
    async getPaymentLinkTransactions(
      @Param('paymentLinkId') paymentLinkId: string,
      @SchoolAuth() schoolId: string,
      @Query() query: FetchSchoolPaymentLinkTransactionsDto,
    ) {
        const response = await this.schoolablePayPaymentLinkService.getPaymentLinkOrderTransactions({
          queryInput: HttpResourceQuery.extractQuery(query),
          paymentLinkId,
          orderId: query.orderId,
        }, schoolId);
        return response;
    }
}