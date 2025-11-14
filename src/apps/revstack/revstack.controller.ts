import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseFilters,
  Request,
  Patch,
} from '@nestjs/common';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { RevstackAuthService } from './auth/auth.service';
import {
  UpdateRevstackUserDTO,
  UpdateRevstackUserPasswordDTO,
  createRevstackUserDTO,
  createRevstackUserResponseDTO,
} from './dto/user.dto';
import {
  StandardResponseDto,
  successResponse,
} from 'src/core/http/responses/common.response';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  RevstackEmailVerificationDTO,
  RevstackOTPVerificationDTO,
  RevstackPhoneVerificationDTO,
  RevstackResetPasswordDTO,
  RevstackUserLoginDTO,
} from './dto/auth.dto';
import {
  CreateRevStackOrganizationResponse,
  CreateRevstackOrganizationDTO,
  UpdateBaseOrganizationDto,
} from './dto/organization.dto';
import { RevstackOrganizationService } from './organization/organization.service';
import { RevstackUserService } from './user/user.service';
import { UserResponse } from 'src/core/http/responses/models/user.response';
import { RevstackWalletService } from './wallet/wallet.service';
import { CreateRevstackWalletDTO } from './dto/wallet.dto';
import { RequestWithAuthUser } from 'src/core/types/models/auth.representation';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { RevstackPosService } from './pos/pos.service';
import { FundTransferPayload, TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { InitialExternalTransferPayload } from 'src/domain/wallet/dto/provider.dto';
import {
  ListWalletTransactionRepresentationResponseDto,
  RevstackCreateWehookDto,
  RevstackUpdateWebhookResponseDto,
  RevstackUpdateWehookUrlDto,
  RevstackWebhookResponseDto,
} from './organization/dtos';
import {
  CreateUserPin,
  VerifyPinDto,
} from 'src/core/http/responses/models/auth.response';
import { RequestWithUser } from 'src/core/types/models/user.representation';
import { AppsService } from '../apps.service';
import { APP_LABELS } from 'src/core/types/apps';
import { CustomerAppAggregateWalletBalanceQueryDto } from '../customer/dto/wallet.dto';
import { RevstackService } from './revstack.service';
import { PaginatedResponseWithJoins } from 'src/core/types/types';

@ApiTags('app/revstack')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack')
@ApiBearerAuth()
@ApiBasicAuth()
export class RevstackController {
  constructor(
    private readonly authService: RevstackAuthService,
    private readonly orgService: RevstackOrganizationService,
    private readonly userService: RevstackUserService,
    private readonly walletService: RevstackWalletService,
    private readonly posService: RevstackPosService,
    private readonly appsService: AppsService,
    private readonly revstackService: RevstackService,
  ) {}

  @Post('auth/register')
  @ApiBody({
    type: createRevstackUserDTO,
    description: 'Register User on Revstack',
  })
  @ApiResponse({
    type: createRevstackUserResponseDTO,
  })
  async registerUser(
    @Body() body: createRevstackUserDTO,
  ): Promise<StandardResponseDto<createRevstackUserResponseDTO>> {
    const resp = await this.authService.registerRevstackUser({
      ...body,
      emailAddress: body.emailAddress.trim().toLowerCase(),
      password: Buffer.from(body.password, 'base64').toString('utf-8')
    });

    return successResponse(resp);
  }

  @Post('auth/login')
  @ApiBody({
    type: RevstackUserLoginDTO,
    description: 'Revstack users login',
  })
  @ApiResponse({
    type: createRevstackUserResponseDTO,
  })
  async login(@Body() body: { emailAddress: string; password: string }) {
    const parsedPasword = Buffer.from(body.password, 'base64').toString('utf-8')
    const resp = await this.authService.login({
      emailAddress: body.emailAddress.trim().toLowerCase(),
      password: parsedPasword,
    });

    return successResponse(resp);
  }

  @Post('auth/forgot-password')
  @ApiBody({
    type: RevstackEmailVerificationDTO,
    description: 'Forgot password',
  })
  @ApiResponse({
    type: RevstackOTPVerificationDTO,
  })
  async forgotPasswordOtp(@Body() body: { emailAddress: string }) {
    const resp = await this.authService.forgotPasswordOtp(body.emailAddress);

    return successResponse(resp);
  }

  @Post('auth/reset-password')
  @ApiBody({
    type: RevstackResetPasswordDTO,
    description: 'Reset password',
  })
  async resetPassword(@Body() body: RevstackResetPasswordDTO) {
    const resp = await this.authService.resetPassword(body);

    return successResponse(resp);
  }

  @Post('otp/resend-email-otp')
  @ApiBody({
    type: RevstackEmailVerificationDTO,
    description: 'Resend email OTP',
  })
  @ApiResponse({
    type: RevstackOTPVerificationDTO,
  })
  async resendEmailOtp(@Body() body: { emailAddress: string }) {
    const resp = await this.authService.resendOtpEmail(body.emailAddress);

    return successResponse(resp);
  }

  @Post('otp/send-phone-otp')
  @ApiBody({
    type: RevstackPhoneVerificationDTO,
    description: 'Send Phone OTP',
  })
  @ApiResponse({
    type: RevstackOTPVerificationDTO,
  })
  async sendPhoneOtp(@Body() body: { phoneNumber: string }) {
    const resp = await this.authService.sendPhoneOtp(body.phoneNumber);

    return successResponse(resp);
  }

  @Post('otp/verify-otp')
  @ApiBody({
    type: RevstackOTPVerificationDTO,
    description: 'Verify OTP',
  })
  @ApiResponse({
    type: Boolean,
  })
  async verifyOtp(@Body() body: RevstackOTPVerificationDTO) {
    const resp = await this.authService.verifyOtp(body);

    return successResponse(resp);
  }

  @Post('organization/onboard')
  @ApiBody({
    type: CreateRevstackOrganizationDTO,
    description: 'Onboard organization on Revstack',
  })
  @ApiResponse({
    type: CreateRevStackOrganizationResponse,
  })
  async onboardOrganization(@Body() body: CreateRevstackOrganizationDTO) {
    const organization = await this.orgService.onboardOrganization(body);

    return successResponse(organization);
  }

  @Get('organization/:organizationId/regenerate-api-key')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async regenerateApiKey(@Param('organizationId') organizationId: string) {
    const apiKey = await this.orgService.regenerateApiKey(organizationId);

    return successResponse(apiKey);
  }

  @Get('organization/:organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async getOrganization(@Param('organizationId') organizationId: string) {
    const organization = await this.orgService.findOrgById(organizationId);

    return successResponse(organization);
  }

  @Patch('organization/:organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async updateOrganization(
    @Param('organizationId') organizationId: string,
    @Body() details: UpdateBaseOrganizationDto,
  ) {
    const organization = await this.orgService.updateOrg(
      organizationId,
      details,
    );

    return successResponse(organization);
  }

  @Get('user/whoami')
  @ApiResponse({
    type: UserResponse,
  })
  async getUser(@Req() req: RequestWithAuthUser) {
    const user = await this.userService.findById(req.user.userId);
    return successResponse(user);
  }

  @Get('user/verify-2fa/:token')
  @ApiResponse({
    type: UserResponse,
  })
  async verify2Fa(
    @Req() req: RequestWithAuthUser,
    @Param('token') token: string,
  ) {
    const validation = await this.userService.verify2Fa(req.user.userId, token);
    return successResponse(validation);
  }

  @ApiParam({
    type: String,
    name: 'id',
  })
  @ApiBody({
    type: UpdateRevstackUserDTO,
    description: 'Update user profile',
  })
  @Post('user/update-profile/:id')
  @ApiResponse({
    type: UserResponse,
  })
  async updateUser(
    @Body() body: UpdateRevstackUserDTO,
    @Param('id') id: string,
  ) {
    const user = await this.userService.updateUser(id, body);

    return successResponse(user);
  }

  @ApiBody({
    type: UpdateRevstackUserPasswordDTO,
    description: 'Update user password',
  })
  @Post('user/update-password')
  @ApiResponse({
    type: UserResponse,
  })
  async updateUserPassword(@Body() body: UpdateRevstackUserPasswordDTO) {
    const user = await this.userService.updateUserPassword(body);

    return successResponse(user);
  }

  @ApiBody({
    type: CreateRevstackWalletDTO,
    description: 'Create wallet',
  })
  @Post('wallet/create')
  async createWallet(@Body() body: CreateRevstackWalletDTO) {
    const wallet = await this.walletService.createWallet(body);

    return successResponse(wallet);
  }

  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @Get('wallet/organization/:organizationId')
  async getOrganizationWallet(@Param('organizationId') organizationId: string) {
    const wallet = await this.walletService.findWalletByOrgId(organizationId);

    return successResponse(wallet);
  }

  @Get('wallet/transactions/:organizationId')
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiResponse({
    status: 200,
    description: 'List of wallet transactions',
    type: ListWalletTransactionRepresentationResponseDto,
  })
  async listTransactionsByOrganizationId(
    @Query() query: PaginationQueryDto,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.walletService.listWalletTransaction({
      query,
      organizationId,
    });

    return successResponse(resp);
  }


  @Get('wallet/transactions/account/:accountNumber')
  async listWalletTransactionByAccNumber(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ){
    const resp = await this.walletService.listWalletTransactionsByAccountNumber({
      query,
      accountNumber,
    });

    return successResponse(resp)
  }

  @Get('wallet/transactions/organization/:orgId/user/:userId')
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of wallet transactions',
    type: ListWalletTransactionRepresentationResponseDto,
  })
  async listTransactionsByUserId(
    @Query() query: PaginationQueryDto,
    @Param('userId') userId: string,
    @Param('orgId') orgId: string,
  ) {
    const revstackOrg = await this.orgService.findOrgById(orgId);
    const resp = await this.walletService.listWalletTransaction({
      query,
      organizationId: revstackOrg.organizationId,
      userId,
    });

    return successResponse(resp);
  }

  @Post('wallet/transfer')
  @ApiBody({
    type: FundTransferPayload,
    description: 'Transfer funds',
  })
  async transferFunds(@Body() body: FundTransferPayload) {
    const resp = await this.walletService.transferFunds(body);

    return successResponse(resp);
  }

  @Post('wallet/external-transfer')
  @ApiBody({
    type: InitialExternalTransferPayload,
    description: 'External Transfer funds',
  })
  async externalTransferFunds(@Body() body: InitialExternalTransferPayload) {
    const resp = await this.walletService.externalFundsTransfer(body);

    return successResponse(resp);
  }

  @Get('pos-terminal/:posId/transactions')
  @ApiParam({ name: 'posId', type: String })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @ApiOperation({ summary: 'Get all transaction for a POS terminal' })
  async getPosTerminalTransactions(
    @Param('posId') posId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const app = await this.appsService.getAppByLabel(APP_LABELS.REVSTACK_APP);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      posTerminalId: posId,
      appId: app.id,
    });

    const transactions = await this.posService.listPosTransactions({
      queryInput: mergedInput,
    });

    return successResponse(transactions);
  }

  @Post('user-pin')
  @ApiBearerAuth()
  @ApiResponse({
    description: 'user pin',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'user pin',
    type: CreateUserPin,
  })
  async createUserPin(
    @Request() req: RequestWithUser,
    @Body('pin') pin: CreateUserPin['pin'],
  ): Promise<StandardResponseDto<boolean>> {
    const user = await this.authService.createUserPin({
      userId: req.user.userId,
      pin,
    });
    return successResponse(user);
  }

  @Post('user-pin/verify')
  @ApiBearerAuth()
  @ApiResponse({
    description: 'current app user',
    type: StandardResponseDto,
  })
  @ApiBody({
    description: 'verify pin',
    type: VerifyPinDto,
  })
  async verifyUserPin(
    @Request() req: RequestWithUser,
    @Body('pin') pin: string,
  ): Promise<StandardResponseDto<boolean>> {
    const verifyPin = await this.authService.verifyUserPin({
      userId: req.user.userId,
      pin,
    });
    return successResponse(verifyPin);
  }

  @Get('pos/transactions/:organizationId')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @ApiQuery({ name: 'terminalId', required: false, type: String })
  @ApiQuery({ name: 'cardPan', required: false, type: String })
  @ApiOperation({ summary: 'Get all POS transactions for an organization' })
  async getPosTransactions(
    @Param('organizationId') organizationId: string,
    @Query('terminalId') terminalId: string,
    @Query('cardPan') cardPan: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const transactions = await this.posService.listOrgPosTransactions(
      {
        queryInput,
        terminalId,
        pan: cardPan,
      },
      organizationId,
    );

    return successResponse(transactions);
  }

  @Get('organization-pos-count/:organizationId')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  async getOrganizationPosCount(
    @Param('organizationId') organizationId: string,
  ) {
    const response = await this.posService.getTotalOrgPos(organizationId);

    return successResponse(response);
  }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: CustomerAppAggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.walletService.sumWalletBalances(query);

    return resp;
  }
  @ApiParam({
    type: String,
    name: 'revstackOrganizationId',
  })
  @ApiResponse({
    type: RevstackWebhookResponseDto,
  })
  @ApiBody({
    type: RevstackCreateWehookDto,
  })
  @Post('/webhook/create/:revstackOrganizationId')
  async createWebhook(
    @Body() body: RevstackCreateWehookDto,
    @Param('revstackOrganizationId') revstackOrganizationId: string,
  ) {
    const resp = await this.revstackService.createWebhook({
      payload: body,
      revstackOrgId: revstackOrganizationId,
    });

    return successResponse(resp);
  }

  @ApiResponse({
    type: RevstackUpdateWebhookResponseDto,
  })
  @ApiBody({
    type: RevstackUpdateWehookUrlDto,
  })
  @Patch('/webhook/updateUrl/:revstackOrganizationId')
  async updateWebhookUrl(
    @Body() body: RevstackUpdateWehookUrlDto,
    @Param('revstackOrganizationId') revstackOrganizationId: string,
  ): Promise<RevstackUpdateWebhookResponseDto> {
    await this.revstackService.updateWebhook({
      payload: body,
      revstackOrgId: revstackOrganizationId,
    });

    return {
      message: 'Webhook URL updated!!!',
    };
  }

  @Get('open/organization-customer-card-fix/:cardPan')
  @ApiParam({
    type: String,
    name: 'cardPan',
  })
  async fixCardPanOrganizationId(
    @Param('cardPan') cardPan: string,
  ) {
    const response = await this.walletService.resolveCardOrganizationMixMatch({
      cardPan,
    });

    return successResponse(response);
  }
}
