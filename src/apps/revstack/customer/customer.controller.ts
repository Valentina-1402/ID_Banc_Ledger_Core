import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
  UseGuards,
  Request,
} from "@nestjs/common";
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from "@nestjs/swagger";
import { RevstackCustomerService } from "./customer.service";
import {
  StandardResponseDto,
  successResponse,
} from "src/core/http/responses/common.response";
import {
  AssignCardToCustomerDto,
  ChargeCustomerCard,
  ConnectWalletDto,
  CreateCustomerDto,
  CreateCustomerWalletDto,
  CustomerDto,
  CustomerWalletResponseDto,
  RegisterRevstackCustomerDto,
  UpdateCustomerDto,
  UpdateCustomerWalletDto,
} from "./dtos/index.dto";
import { BaseAppExceptionsFilter } from "src/core/exceptions";
import { RevstackCustomerCardService } from "./cards/customer-cards.service";
import { RevstackAppPaymentService } from "../invoices/payment.service";
import { RevstackInvoiceService } from "../invoices/invoice.service";
import { PaymentResponseDto } from "../invoices/dto/payment.dto";
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from "src/core/utils/paginator/query-dto";
import {
  ResetPasswordDto,
  ResetPasswordOtpDto,
} from 'src/domain/auth/auth.dto';
import { RequestWithUser } from 'src/core/types/models/user.representation';
import { RevstackCustomerWalletService } from "./wallets/customer-wallet.service";
import { BlockCardDTO } from "src/domain/cards/dtos";
import NfcCardsModel from "src/core/database/models/nfc-cards.model";
import { NfcCardsService } from "src/domain/cards/nfc.service";
import { OrganizationMemberGuard } from "src/core/guards/organization-member.guard";

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  "x-pos-key": [],
  "x-api-key": [],
})
@ApiTags("Revstack Customer")
// @UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
// @Controller('app/revstack/organization/:organizationId/customer'
@Controller("app/revstack/organization")
export class RevstackCustomerController {
  constructor(
    private readonly customerService: RevstackCustomerService,
    private readonly customerCard: RevstackCustomerCardService,
    private readonly revstackAppPaymentService: RevstackAppPaymentService,
    private readonly revstackInvoiceService: RevstackInvoiceService,
    private customerWalletTransactionService: RevstackCustomerWalletService,
    private readonly nfcCardService: NfcCardsService
  ) {}

  @ApiParam({ name: "organizationId", type: String })
  @ApiOperation({
    summary: "List customers for organization with Pagination Enabled",
  })
  @ApiQuery({ name: "filterJsonUrlEncoded", required: false, type: String })
  @ApiResponse({ type: [CustomerDto] })
  @Get("/:organizationId/customer")
  async getCustomers(
    @Param("organizationId") organizationId: string,
    @Query() query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.customerService.getOrganizationCustomers(
      organizationId,
      queryInput
    );
    return successResponse(resp);
  }

  @ApiParam({ name: "organizationId", type: String })
  @ApiOperation({
    summary: "Gets customer growth chart data",
  })
  @Get("/:organizationId/customer-chart")
  async getCustomersGrowthChartData(
    @Param("organizationId") organizationId: string
  ) {
    const resp = await this.customerService.getCustomerGrowthChartData(
      organizationId
    );

    return successResponse(resp);
  }

  @ApiOperation({
    summary: "Get deposit growth data for chart",
  })
  @ApiParam({ name: "organizationId", type: String })
  @Get("/:organizationId/deposit-growth")
  async getOrganizationWalletDepositGrowth(
    @Param("organizationId") organizationId: string
  ) {
    const result = await this.customerWalletTransactionService.getDepositGrowth(
      {
        organizationId,
      }
    );
    return successResponse(result);
  }

  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiResponse({ type: CustomerDto })
  @Get("/:organizationId/customer/:customerId")
  async getCustomer(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string
  ) {
    const resp = await this.customerService.getOrganizationCustomerById(
      organizationId,
      customerId
    );
    return successResponse(resp);
  }

  @Post("/:organizationId/customer")
  @ApiParam({ name: "organizationId", type: String })
  @ApiResponse({ type: CustomerDto })
  @ApiOperation({ summary: "Create a customer for an organization" })
  @ApiBody({ type: CreateCustomerDto })
  async createCustomer(
    @Param('organizationId') organizationId: string,
    @Body() customer: CreateCustomerDto,
    @Request() req: RequestWithUser,
  ) {
    const resp = await this.customerService.createCustomer(
      organizationId,
      customer,
      req.user.userId, true
    );
    return successResponse(resp);
  }

  @Post(':organizationId/register/customer')
  @ApiParam({
    name: "organizationId",
    type: String,
    description: "organizationId must be a revstack organization ID",
  })
  @ApiResponse({ type: CustomerDto })
  @ApiOperation({ summary: "Register ID banc customer on Revstack" })
  @ApiBody({
    type: RegisterRevstackCustomerDto,
    description:
      "CardPan is required. \
  Others are optional. \
  A userId can be provided to register a user that exists on core to revstack. Where userId is not provided email or phone must be provided.",
  })
  @ApiConsumes("application/json", "multipart/form-data")
  async registerCustomer(
    @Param('organizationId') organizationId: string,
    @Body() customer: RegisterRevstackCustomerDto,
    @Request() req: RequestWithUser,
  ) {
    const resp = await this.customerService.registerCustomer(
      organizationId,
      customer,
      req.user.userId,
    );
    return successResponse(resp);
  }

  @Post("open/customer/reset-password/send/otp")
  @ApiBody({
    description:
      "Activate revstack customer user account by sending a password reset otp to customer email",
    type: ResetPasswordOtpDto,
  })
  async sendPasswordResetOtp(@Body() body: ResetPasswordOtpDto) {
    const otp = await this.customerService.requestOTPtoActivateCustomer(body);
    return successResponse({ id: otp.id });
  }

  @Post("open/customer/complete-password-reset")
  @ApiBody({
    description: "Complete revstack customer password reset.",
    type: ResetPasswordDto,
  })
  async passwordReset(@Body() body: ResetPasswordDto) {
    const auth = await this.customerService.createCustomerPassword(body);
    return successResponse(auth);
  }

  @Patch("/:organizationId/customer/:customerId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Update a customer for an organization" })
  @ApiBody({ type: UpdateCustomerDto })
  @ApiResponse({ type: CustomerDto })
  async updateCustomer(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Body() customer: UpdateCustomerDto
  ) {
    const resp = await this.customerService.updateCustomer(
      organizationId,
      customerId,
      customer
    );
    return successResponse(resp);
  }

  @Delete("/:organizationId/customer/:customerId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Delete a customer for an organization" })
  async deleteCustomer(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string
  ) {
    const resp = await this.customerService.deleteCustomer(
      organizationId,
      customerId
    );
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:customerId/wallets")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Get customer wallets" })
  @ApiResponse({ type: [CustomerWalletResponseDto] })
  async getCustomerWallets(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string
  ) {
    const resp = await this.customerService.getCustomerWallets(customerId);
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:customerId/wallets/:walletId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiParam({ name: "walletId", type: String })
  @ApiOperation({ summary: "Get customer wallet" })
  @ApiResponse({ type: CustomerWalletResponseDto })
  async getCustomerWallet(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Param("walletId") walletId: string
  ) {
    const resp = await this.customerService.getCustomerWalletByCustomerId(
      organizationId,
      customerId,
      walletId
    );
    return successResponse(resp);
  }

  @Post("/:organizationId/customer/wallets")
  @ApiParam({ name: "organizationId", type: String })
  @ApiOperation({ summary: "Create customer wallet" })
  @ApiBody({ type: CreateCustomerWalletDto })
  @ApiResponse({ type: CustomerWalletResponseDto })
  async createCustomerWallet(
    @Param("organizationId") organizationId: string,
    @Body("customerId") customerId: CreateCustomerWalletDto["customerId"]
  ) {
    const resp = await this.customerService.createCustomerWallet(
      customerId,
      organizationId
    );
    return successResponse(resp);
  }

  @Patch("/:organizationId/customer/:customerId/wallets/:walletId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiParam({ name: "walletId", type: String })
  @ApiOperation({ summary: "Update customer wallet" })
  @ApiBody({ type: UpdateCustomerWalletDto })
  @ApiResponse({ type: CustomerWalletResponseDto })
  async updateCustomerWallet(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Param("walletId") walletId: string,
    @Body() body: UpdateCustomerWalletDto
  ) {
    const resp = await this.customerService.updateCustomerWallet(
      customerId,
      organizationId,
      walletId,
      body.accountName,
      body.owner
    );
    return successResponse(resp);
  }

  @Post("/:organizationId/customer/:customerId/cards/connect")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiBody({ type: ConnectWalletDto })
  @ApiOperation({ summary: "Connect customer card" })
  async connectCustomerCard(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Body() body: ConnectWalletDto
  ) {
    await this.customerCard.connectCustomerCard(organizationId, {
      cardId: body.cardId,
      walletId: body.walletId,
      customerId,
    });
    return successResponse({ message: "Card connected successfully" });
  }

  @Post("/:organizationId/customer/cards/disconnect")
  @ApiParam({ name: "organizationId", type: String })
  @ApiBody({ type: ConnectWalletDto })
  @ApiOperation({ summary: "Disconnect customer card" })
  async disconnectCustomerCard(
    @Param("organizationId") organizationId: string,
    @Body() body: ConnectWalletDto
  ) {
    await this.customerCard.disconnectCustomerCard(body.cardId);
    return successResponse({ message: "Card disconnected successfully" });
  }

  @Post("/cards/charge-customer-on-pos")
  @ApiBody({ type: ChargeCustomerCard })
  @ApiOperation({ summary: "Charge customer card" })
  @ApiResponse({ type: String })
  async chargeCustomerCard(@Body() body: ChargeCustomerCard) {
    const resp = await this.customerCard.chargeCustomerCard(body);
    return successResponse(resp);
  }

  @Post("/cards/charge-customer-on-pos-queued")
  @ApiBody({ type: ChargeCustomerCard })
  @ApiOperation({ summary: "Queued version of Charge customer card" })
  @ApiResponse({ type: String })
  async chargeCustomerCardQueued(@Body() body: ChargeCustomerCard) {
    const resp = await this.customerCard.chargeCustomerCard(body, true);
    return successResponse(resp);
  }

  @Post("/:organizationId/customer/cards/assign")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "cardPan", type: String })
  @ApiOperation({ summary: "Assign card to customer" })
  async assignCardToCustomer(@Body() body: AssignCardToCustomerDto) {
    const response = await this.customerCard.assignCustomerCard(body);

    return successResponse(response);
  }

  @Patch("/customer/:customerId/cards/:cardPan/link-card-to-org")
  @ApiParam({ name: "cardPan", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Link card to customer's organization" })
  async linkCardToOrganization(@Param() cardPan: string, @Param() customerId: string ) {
    const response = await this.customerCard.linkCardToOrganization(cardPan,customerId );
    return successResponse(response);
  }

  

  @Get("/:organizationId/customer/:customerId/payments")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Get customer payments" })
  @ApiQuery({ name: "filterJsonUrlEncoded", required: false, type: String })
  @ApiResponse({ type: [PaymentResponseDto] })
  async getCustomerPayments(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Query() query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.customerService.getCustomerWalletTransactions(
      customerId,
      queryInput
    );
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:groupId/payments")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "groupId", type: String })
  @ApiOperation({ summary: "Get customer group payments" })
  @ApiQuery({ name: "filterJsonUrlEncoded", required: false, type: String })
  @ApiResponse({ type: [PaymentResponseDto] })
  async getCustomerGroupPayments(
    @Param("organizationId") organizationId: string,
    @Param("groupId") groupId: string,
    @Query() query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.revstackAppPaymentService.getCustomerGroupPayments(
      organizationId,
      groupId,
      queryInput
    );
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:customerId/payments/:paymentId")
  @ApiResponse({ type: PaymentResponseDto })
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiParam({ name: "paymentId", type: String })
  @ApiOperation({ summary: "Get customer payment" })
  async getCustomerPayment(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Param("paymentId") paymentId: string
  ) {
    const resp = await this.revstackAppPaymentService.findPaymentById(
      paymentId
    );
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:customerId/invoices")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiOperation({ summary: "Get customer invoices" })
  @ApiQuery({ name: "filterJsonUrlEncoded", required: false, type: String })
  async getCustomerInvoices(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Query() query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.revstackInvoiceService.getCustomerInvoices(
      customerId,
      queryInput
    );
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/:customerId/invoices/:invoiceId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String })
  @ApiParam({ name: "invoiceId", type: String })
  @ApiOperation({ summary: "Get customer invoice" })
  // @ApiResponse({ type: CustomerInvoiceResponseDto })
  async getCustomerInvoice(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
    @Param("invoiceId") invoiceId: string
  ) {
    const resp = await this.revstackInvoiceService.getInvoiceById(invoiceId);
    return successResponse(resp);
  }

  @Get("/:organizationId/customer/by-location/:locationId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "locationId", type: String })
  @ApiOperation({ summary: "Get customers by location" })
  @ApiQuery({ name: "filterJsonUrlEncoded", required: false, type: String })
  async getCustomersByLocation(
    @Param("organizationId") organizationId: string,
    @Param("locationId") locationId: string,
    @Query() query: PaginationQueryDto
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.customerService.getCustomersByLocation(
      locationId,
      organizationId,
      queryInput
    );
    return successResponse(resp);
  }

  @UseGuards(OrganizationMemberGuard)
  @Post("/:organizationId/customer/:userId/nfc/block")
  @ApiBody({
    type: BlockCardDTO,
  })
  async blockNfcCard(
    @Body("cardId") cardId: BlockCardDTO["cardId"],
    @Param("userId") userId: string
  ): Promise<StandardResponseDto<NfcCardsModel | undefined>> {
    const card = await this.nfcCardService.blockCard(cardId, userId);
    return successResponse(card);
  }

  @UseGuards(OrganizationMemberGuard)
  @Post("/:organizationId/customer/:userId/nfc/unblock")
  @ApiBody({
    type: BlockCardDTO,
  })
  async unblockNfcCard(
    @Body("cardId") cardId: BlockCardDTO["cardId"],
    @Param("userId") userId: string
  ): Promise<StandardResponseDto<NfcCardsModel | undefined>> {
    const card = await this.nfcCardService.unblockCard(cardId, userId);
    return successResponse(card);
  }

  @Get("/:organizationId/check-customer")
  @ApiParam({ name: "organizationId", type: String })
  @ApiQuery({ name: "email", type: String,  required: true })
  @ApiQuery({ name: "phone", type: String, required: true })
  @ApiOperation({ summary: "Check if customer exists" })
  async checkIfCustomerExists(
    @Param("organizationId") organizationId: string,
    @Query("email") email: string,
    @Query("phone") phone: string
  ) {
    const resp = await this.customerService.checkCustomer(organizationId, {
      email,
      phone,
    });
    return successResponse(resp);
  }

  @Post("/:organizationId/customer/:customerId/resend-onboarding-email")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "customerId", type: String,  required: true })
  @ApiOperation({ summary: "Resend onboarding email" })
  async resendOnboardNotification(
    @Param("organizationId") organizationId: string,
    @Param("customerId") customerId: string,
  ) {
    const resp = await this.customerService.resendOnboardNotification(customerId);
    return successResponse(resp);
  }


  @Post("/:organizationId/register/customer/:userId")
  @ApiParam({ name: "organizationId", type: String })
  @ApiParam({ name: "userId", type: String})
  @ApiOperation({ summary: "Add a customer with existing core user ID" })
  async createRevstackCustomerWithExistingCoreUser(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req: RequestWithUser,
  ) {
    const resp = await this.customerService.createRevstackCustomerWithExistingCoreUser(userId, organizationId, req.user.userId, true);
    return successResponse(resp);
  }
}
