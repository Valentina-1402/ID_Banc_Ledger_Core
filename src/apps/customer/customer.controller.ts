import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  CompleteCustomerPinResetRequestDto,
  createCustomerAppCustomerDto,
  createCustomerAppCustomerFromPosDto,
} from './dto/customer.dto';
import { CustomerAppService } from './customer.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  BusinessWalletTransafer,
  CreateCustomerWalletDTO,
  CustomerAppAggregateWalletBalanceQueryDto,
  CustomerWalletFreezeActivityDto,
} from './dto/wallet.dto';
import { CustomerAppWalletService } from './wallet/wallet.service';
import { CustomerAppCardsService } from './cards/cards.service';
import { SetCustomerCardTransactionLimitDTO } from './dto/card.dto';
import { CustomerAppInvoiceService } from './invoice/invoice.service';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  'x-pos-key': [],
  'x-api-key': [],
})
@UseFilters(BaseAppExceptionsFilter)
@ApiTags('app/customer')
@Controller('app/customer')
export class CustomerAppController {
  constructor(
    private readonly customerAppService: CustomerAppService,
    private readonly customerWalletService: CustomerAppWalletService,
    private readonly customerInvoiceService: CustomerAppInvoiceService,
    private readonly customerCardService: CustomerAppCardsService,
  ) {}

  @Post('register/customer')
  @ApiBody({
    type: createCustomerAppCustomerDto,
    description: 'Create a customer',
  })
  async createCustomer(@Body() body: createCustomerAppCustomerDto) {
    const customer = await this.customerAppService.createCustomer(body);

    return successResponse(customer);
  }

  @Get('customer/:id')
  @ApiParam({
    type: String,
    name: 'id',
    description: 'A valid customer ID',
  })
  async getCustomer(@Param('id') id: string) {
    const customer = await this.customerAppService.getCustomer(id);

    return successResponse(customer);
  }

  @Post('pin/:userId')
  @ApiParam({
    type: String,
    name: 'userId',
    description: 'A valid user ID',
  })
  @ApiBody({
    type: String,
    description: 'Customer Pin',
  })
  async createCustomerPin(
    @Body('pin') pin: string,
    @Param('userId') userId: string,
  ) {
    const response = await this.customerAppService.createPin(userId, pin);

    return successResponse(response);
  }

  @Post('wallet/create')
  @ApiBody({
    type: CreateCustomerWalletDTO,
    description: 'Create a customer wallet',
  })
  async createCustomerWallet(@Body() body: CreateCustomerWalletDTO) {
    const wallet = await this.customerWalletService.createCustomerWallet(body);

    return successResponse(wallet);
  }

  @Get('wallet/transactions/:userId/:cardId')
  @ApiParam({
    type: String,
    name: 'userId',
    description: "Customer's user ID",
  })
  @ApiParam({
    type: String,
    name: 'cardId',
    description: "Customer's card ID",
  })
  async getCustomerCardTransactions(
    @Query() query: PaginationQueryDto,
    @Param('userId') userId: string,
    @Param('cardId') cardId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const customer =
      await this.customerWalletService.getCustomerWalletTransactions(
        queryInput,
        {
          cardId,
          userId,
        },
      );

    return successResponse(customer);
  }

  @Post('wallet/transfer')
  @ApiBody({
    type: BusinessWalletTransafer,
    description: 'Make payment from customer wallet to business wallet',
  })
  async customerToBusinessTransfer(@Body() body: BusinessWalletTransafer) {
    const response = await this.customerWalletService.businessWalletTransafer(
      body,
    );

    return successResponse(response);
  }

  @Post('wallet/transafer/invoice')
  @ApiBody({
    type: BusinessWalletTransafer,
    description: 'Make payment from customer wallet to business wallet',
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  async customerToBusinessTransferWithInvoice(
    @Body() body: BusinessWalletTransafer,
    @Param('invoiceId') invoiceId: string,
  ) {
    const response =
      await this.customerWalletService.businessWalletTransaferWithInvoice(
        body,
        invoiceId,
      );

    return successResponse(response);
  }

  @Post('cards/block/:cardId/:userId')
  @ApiParam({
    type: String,
    name: 'userId',
    description: 'Customer User Id',
  })
  @ApiParam({
    type: String,
    name: 'cardId',
    description: 'Customer card Id',
  })
  async blockCustomerCard(
    @Param('userId') userId: string,
    @Param('cardId') cardId: string,
  ) {
    const response = await this.customerCardService.blockCard(userId, cardId);

    return successResponse(response);
  }

  @Post('cards/set-limit')
  @ApiBody({
    type: SetCustomerCardTransactionLimitDTO,
    description: 'Set transaction limit for a customer card',
  })
  async setCardLimit(@Body() body: SetCustomerCardTransactionLimitDTO) {
    const response = await this.customerCardService.setTransactionLimit(body);

    return successResponse(response);
  }

  @Get('cards/nfc/:userId')
  @ApiParam({
    type: String,
    name: 'userId',
    description: 'Customer user ID',
  })
  async getCustomerNfcCards(@Param('userId') userId: string) {
    const cards = await this.customerCardService.getAllNfcCards(userId);

    return successResponse(cards);
  }

  @Get('invoice/:customerId/:cardId')
  @ApiParam({
    type: String,
    name: 'customerId',
    description: 'A valid Customer ID',
  })
  @ApiParam({
    type: String,
    name: 'cardId',
    description: 'Customer card ID',
  })
  async getCustomerInvoices(
    @Param('customerId') customerId: string,
    @Param('cardId') cardId: string,
    @Query() query: any,
  ) {
    const invoices = await this.customerInvoiceService.getCustomerInvoices(
      customerId,
      cardId,
      query,
    );

    return successResponse(invoices);
  }

  @Get('invoice/:customerId/:invoiceId')
  @ApiParam({
    type: String,
    name: 'customerId',
    description: 'A valid Customer ID',
  })
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  async getCustomerInvoice(
    @Param('customerId') customerId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    const invoice = await this.customerInvoiceService.getCustomerInvoice(
      customerId,
      invoiceId,
    );

    return successResponse(invoice);
  }

  @Get('invoice/:invoiceId')
  @ApiParam({
    type: String,
    name: 'invoiceId',
    description: 'A valid invoice ID',
  })
  async getInvoicePayments(@Param('invoiceId') invoiceId: string) {
    const invoice = await this.customerInvoiceService.getInvoiceTransactions(
      invoiceId,
    );

    return successResponse(invoice);
  }

  @Post('pos/onboard/register/customer')
  @ApiBody({
    type: createCustomerAppCustomerFromPosDto,
    description: 'Create a customer',
  })
  async createCustomerFromPos(
    @Body() body: createCustomerAppCustomerFromPosDto,
  ) {
    const customer = await this.customerAppService.createCustomerFromPos(body);

    return successResponse(customer);
  }

  @Post('wallet/status/activity')
  @ApiBody({
    type: CustomerWalletFreezeActivityDto,
  })
  @ApiOperation({
    description: 'An endpoint to freeze and unfreeze a customer wallet',
  })
  async updateCustomerWalletActivity(
    @Body() body: CustomerWalletFreezeActivityDto,
  ) {
    const response = await this.customerWalletService.freezeAndUnfreezeWallet(
      body,
    );
    return successResponse(response, {
      message: 'Wallet status updated successfully.',
    });
  }

  @Post('reset/pin/initate/:cardId')
  @ApiParam({
    type: String,
    name: 'cardId',
    description: 'A valid customer card ID',
  })
  async initateCustomerPinReset(@Param('cardId') cardId: string) {
    const response = await this.customerAppService.initiatePinReset(cardId);

    return successResponse(response);
  }

  @Post('reset/pin/complete')
  @ApiBody({
    type: CompleteCustomerPinResetRequestDto,
  })
  @ApiOperation({
    description: 'Completes a pin reset for a customer',
  })
  async completeCustomerPinReset(
    @Body() body: CompleteCustomerPinResetRequestDto,
  ) {
    const response = await this.customerAppService.completePinRest(body);

    return successResponse(response);
  }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: CustomerAppAggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.customerWalletService.sumWalletBalances(query);

    return resp;
  }
}
