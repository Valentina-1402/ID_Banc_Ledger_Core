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
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { RevstackPublicCustomerService } from './customer-pb.service';
import { successResponse } from 'src/core/http/responses/common.response';
import {
  AssignCardToCustomerByEmailDto,
  CreatePublicRevstackCustomerDto,
  CreatePublicRevstackCustomerWithWalletDto,
  CreatePublicRevstackOrganizationWebhookDto,
  DebitCustomerAccountDto,
  RevstackBusinessWalletWithdrawalDto,
  UpdatePublicRevstackOrganizationWebhookDto,
} from '../dtos/index.dto';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { RevstackOrgId } from './decorator/org.decorator';
import { CustomerWithhWalletResponse, WalletResponse } from '../dtos/customer-with-wallet-response.dto';
import { LocationsResponseDTO } from '../../dto/locations.dto';

@ApiSecurity({
  'x-api-key': [],
})
@ApiTags('Revstack Customer Public')
@Controller('app/revstack/public')
@UseFilters(BaseAppExceptionsFilter)
export class RevstackPublicCustomerController {
  constructor(
    private readonly publicCustomerService: RevstackPublicCustomerService,
  ) {}

  @Post('/create/customer')
  @ApiBody({
    type: CreatePublicRevstackCustomerDto,
  })
  @ApiOperation({
    summary: 'An endpoint to create a customer for a revstack organization',
  })
  async createCustomer(
    @RevstackOrgId() organizationId: string,
    @Body() data: CreatePublicRevstackCustomerDto,
  ) {
    const response = await this.publicCustomerService.createCustomer(
      organizationId,
      data,
    );
    return successResponse(response);
  }

  @Post('/create/customer-with-wallet')
  @ApiBody({
    type: CreatePublicRevstackCustomerWithWalletDto,
  })
  @ApiResponse({
    type: CustomerWithhWalletResponse,
  })
  @ApiOperation({ summary: 'An endpoint to create a customer with wallet and pin for a revstack organization' })
  async createCustomerWallet(
    @RevstackOrgId() organizationId: string,
    @Body() data: CreatePublicRevstackCustomerWithWalletDto,
  ) {
    const resp = await this.publicCustomerService.createCustomerWithWallet(
      data.locationOrganizationId ?? organizationId,
      data
    );
    return successResponse(resp);
  }

  @Get('/get-user-balance/:account/:pin')
  @ApiOperation({ summary: 'An endpoint to get customer wallet details from account number and pin' })
  @ApiResponse({
    type: WalletResponse,
  })
  async getCustomerBalance(
    @Param('account') account: string,
    @Param('pin') pin: string,
  ) {
    const resp = await this.publicCustomerService.getCustomerBalance(
       account, pin
    );
    return successResponse(resp);
  }

  @Post('/assign/card/by-email')
  @ApiBody({
    type: AssignCardToCustomerByEmailDto,
  })
  @ApiOperation({
    summary: 'An endpoint to assign a card to a customer by email.',
  })

  async assignCustomerCard(
    @RevstackOrgId() organizationId: string,
    @Body() data: AssignCardToCustomerByEmailDto,
  ) {
    const response = await this.publicCustomerService.assignCustomerCard(
      data,
    );
    return successResponse(response);
  }

  @Get('/list/banks')
  @ApiOperation({
    summary: 'An endpoint to list banks',
  })
  async listBanks() {
    const response = await this.publicCustomerService.listBanks();
    return successResponse(response);
  }

  @Get('/customer/by-email')
  @ApiQuery({
    type: String,
    name: 'email',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch a customer information by email address',
  })
  async getCustomerInfoByEmail(@Query('email') email: string) {
    const response = await this.publicCustomerService.getCustomerByEmail(email);
    return successResponse(response);
  }

  @Get('/customer/:customerId')
  @ApiParam({
    type: String,
    name: 'customerId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch a customer information',
  })
  async getCustomerInfo(@Param('customerId') customerId: string) {
    const response = await this.publicCustomerService.getCustomerInfo(
      customerId,
    );
    return successResponse(response);
  }

  @Post('/debit/customer')
  @ApiBody({
    type: DebitCustomerAccountDto,
  })
  @ApiOperation({
    summary: 'An endpoint to debit a customer account',
  })
  async debitCustomerAccount(@Body() data: DebitCustomerAccountDto) {
    const response = await this.publicCustomerService.debitCustomerAccount(
      data,
    );
    return successResponse(response);
  }

  @Post('/business/withdrawal')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: RevstackBusinessWalletWithdrawalDto,
  })
  @ApiOperation({
    summary: 'An endpoint to transfer from a business wallet to external bank',
  })
  async triggerBusinessWithdrawal(
    @RevstackOrgId() organizationId: string,
    @Body() data: RevstackBusinessWalletWithdrawalDto,
  ) {
    const response = await this.publicCustomerService.triggerBusinessWithdrawal(
      organizationId,
      data,
    );
    return successResponse(response);
  }

  @Get('/customer/transactions/:customerId')
  @ApiParam({
    type: String,
    name: 'customerId',
  })
  @ApiOperation({
    summary: 'An endpoint to list customer transactions',
  })
  async getCustomerTransactions(
    @Param('customerId') customerId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const response = await this.publicCustomerService.getCustomerTransactions(
      {
        queryInput,
      },
      customerId,
    );
    return response;
  }

  @Get('/wallet-information/:walletId')
  @ApiParam({
    type: String,
    name: 'walletId',
  })
  @ApiOperation({
    summary: 'An endpoint to fetch a wallet information',
  })
  async walletInformation(@Param('walletId') walletId: string) {
    const response = await this.publicCustomerService.walletInformation(walletId);
    return successResponse(response);
  }

  @Post('/business/webhook/create')
  @ApiBody({
    type: CreatePublicRevstackOrganizationWebhookDto,
  })
  @ApiOperation({
    summary: 'An endpoint to create a webhook for a revstack organization',
  })
  async createBusinessWebhook(
    @RevstackOrgId() organizationId: string,
    @Body() data: CreatePublicRevstackOrganizationWebhookDto,
  ) {
    const response = await this.publicCustomerService.createBusinessWebhook(
      data,
      organizationId,
    );
    return successResponse(response);
  }
  
  @Put('/business/webhook')
  @ApiBody({
    type: UpdatePublicRevstackOrganizationWebhookDto,
  }) 
  @ApiOperation({
    summary: 'An endpoint to update a webhook for a revstack organization',
  })
  async updateBusinessWebhook(
    @RevstackOrgId() organizationId: string,
    @Body() data: UpdatePublicRevstackOrganizationWebhookDto,
  ) {
    const response = await this.publicCustomerService.updateBusinessWebhook(
      data,
      organizationId,
    );
    return successResponse(response);
  }


  @Get('/locations')
  @ApiOkResponse({
    status: 200,
    type: LocationsResponseDTO,
    description: 'List locations response.',
  })
  @ApiOperation({
    summary: 'An endpoint to list locations',
  })
  async getLocations(@RevstackOrgId() organizationId: string, @Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const locations = await this.publicCustomerService.getLocations(organizationId, queryInput)
    return successResponse(locations)
  }
}
