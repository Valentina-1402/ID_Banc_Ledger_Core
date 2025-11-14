import {
  UseGuards,
  UseFilters,
  Controller,
  Get,
  Param,
  Query,
  Post,
  Body,
  Res,
  Patch,
  Delete,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { OrganizationMemberGuard } from 'src/core/guards/organization-member.guard';
import { RevstackWalletService } from '../wallet/wallet.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { Response } from 'express';
import { RevstackAppPaymentService } from '../invoices/payment.service';
import { RevstackOrganizationMembersService } from './teams/organization-members.service';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { SettlementService } from 'src/domain/pos-terminal/settlement/settlement.service';
import {
  AddMemberToLocation,
  InviteRevstackOrganizationMember,
  UpdateRevstackOrganizationMember,
} from './dtos/teams.dto';
import {
  CreateRevstackBusinessBankAccountDto,
  CreateRevstackOrganizationWebhookWithoutOrgIdDto,
  ListWalletTransactionRepresentationResponseDto,
  RevstackBusinessBankAccountDto,
  UpdateRevstackBusinessBankAccountDto,
  UpdateRevstackOrganizationWebhookWithoutOrgIdDto,
  WalletTransactionMetrics,
} from './dtos';
import { RevstackPosService } from '../pos/pos.service';
import { RevstackOrganizationService } from './organization.service';

@ApiBearerAuth()
@ApiTags('Revstack Organization')
@UseGuards(OrganizationMemberGuard)
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization/:organizationId')
export class RevstackOrganizationController {
  constructor(
    private readonly revstackWalletService: RevstackWalletService,
    private readonly revstackPosService: RevstackPosService,
    private readonly revstackAppPaymentService: RevstackAppPaymentService,
    private readonly revstackOrganizationMembersService: RevstackOrganizationMembersService,
    private readonly settlementService: SettlementService,
    private readonly revstackOrgService: RevstackOrganizationService,
  ) {}

  @Get('wallets')
  async getOrganizationWallet(@Param('organizationId') organizationId: string) {
    const wallet = await this.revstackWalletService.getOrganizationWallet(
      organizationId,
    );
    return successResponse(wallet);
  }

  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        accountName: {
          type: 'string',
          description: 'Name of the wallet account',
        },
      },
    },
  })
  @Post('wallets')
  async createOrganizationWallet(
    @Param('organizationId') organizationId: string,
    @Body('accountName') accountName: string,
  ) {
    const wallet =
      await this.revstackWalletService.createOrganizationSettlementWallet({
        organizationId,
        accountName,
      });
    return successResponse(wallet);
  }

  @ApiOperation({
    summary:
      'List wallet transactions for organization with Pagination Enabled',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiQuery({ name: 'filterJsonUrlEncoded', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'List of wallet transactions',
    type: ListWalletTransactionRepresentationResponseDto,
  })
  @Get('wallet/transactions')
  async getOrganizationWalletTransactions(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const transactions =
      await this.revstackWalletService.getOrganizationWalletTransactions(
        organizationId,
        query,
      );
    return successResponse(transactions);
  }


  @ApiOperation({
    summary:
      'get wallet transaction metrics for an organization',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiResponse({
    status: 200,
    description: 'Get wallet transaction metrics',
    type: WalletTransactionMetrics,
  })
  @Get('wallet/transactions/metrics')
  async getWalletTransactionMetrics(
    @Param('organizationId') organizationId: string,
  ) {
    const transactionMetrics =
      await this.revstackWalletService.getWalletTransactionMetrics(
        organizationId
      );
    return successResponse(transactionMetrics);
  }


  @ApiOperation({
    summary:
      'get wallet transaction growth data for an organization',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiResponse({
    status: 200,
    description: 'Get wallet transaction growth data',
  })
  @Get('wallet/transactions/growth-data')
  async getWalletTransactionGrowthData(
    @Param('organizationId') organizationId: string,
  ) {
    const transactionGrowth =
      await this.revstackWalletService.getOrganizationTransactionGrowthData(
        organizationId
      );
    return successResponse(transactionGrowth);
  }


  @ApiOperation({
    summary: 'Get one wallet transaction by ID',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'transactionId', type: String })
  @Get('wallet/transactions/:transactionId')
  async getOrganizationWalletTransaction(
    @Param('organizationId') organizationId: string,
    @Param('transactionId') transactionId: string,
  ) {
    const transaction =
      await this.revstackWalletService.getOrganizationWalletTransaction(
        organizationId,
        transactionId,
      );
    return successResponse(transaction);
  }

  @ApiOperation({
    summary: 'export wallet transactions for organization',
  })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiQuery({
    name: 'filterJsonUrlEncoded',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'format',
    required: false,
    type: String,
    enum: ['csv', 'xlsx'],
  })
  @Get('wallet/export/transactions')
  async exportOrganizationWalletTransactions(
    @Param('organizationId') organizationId: string,
    @Query('format') format: 'csv' | 'xlsx' = 'csv',
    @Query() query: PaginationQueryDto,
    @Res() res: Response,
  ) {
    await this.revstackWalletService.exportOrganizationWalletTransactions(
      organizationId,
      format,
      query,
      res,
    );
  }

  @Get('payments')
  @ApiOperation({ description: 'get organization payments' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async getOrganizationPayments(
    @Param('organizationId') organizationId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
  ) {
    const payments =
      await this.revstackAppPaymentService.findAllOrganizationPayment(
        organizationId,
        { page, limit, sortField, sortOrder, filter },
      );
    return successResponse(payments);
  }

  @Get('members')
  @ApiOperation({ description: 'get organization members' })
  @ApiParam({ name: 'organizationId', type: String })
  async getOrganizationMembers(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto
  ) {
    const members =
      await this.revstackOrganizationMembersService.getOrganizationMembers(
        organizationId,
        query
      );
    return successResponse(members);
  }

  @Post('members/invite')
  @ApiOperation({ description: 'invite organization member' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: InviteRevstackOrganizationMember })
  async inviteOrganizationMember(
    @Param('organizationId') organizationId: string,
    @Body() body: InviteRevstackOrganizationMember,
  ) {
    const member =
      await this.revstackOrganizationMembersService.inviteOrganizationMember({
        ...body,
        revstackOrganizationId: organizationId,
      });
    return successResponse(member, {
      message: 'member invite sent',
    });
  }

  @Post('members/add-to-location')
  @ApiOperation({ description: 'add member to location' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiBody({ type: AddMemberToLocation })
  async addMemberToLocation(
    @Param('organizationId') organizationId: string,
    @Body() body: AddMemberToLocation,
  ) {
    const member =
      await this.revstackOrganizationMembersService.addMemberToLocation({
        ...body,
        organizationId,
      });
    return successResponse(member, {
      message: 'member added to location',
    });
  }

  @Patch('members/:memberId')
  @ApiOperation({ description: 'update organization member' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'memberId', type: String })
  @ApiBody({ type: UpdateRevstackOrganizationMember })
  async updateOrganizationMember(
    @Param('organizationId') organizationId: string,
    @Param('memberId') memberId: string,
    @Body() body: UpdateRevstackOrganizationMember,
  ) {
    const member =
      await this.revstackOrganizationMembersService.updateOrganizationMember(
        memberId,
        body,
      );
    return successResponse(member, {
      message: 'member updated',
    });
  }

  @Delete('members/:memberId')
  @ApiOperation({ description: 'delete organization member' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'memberId', type: String })
  async deleteOrganizationMember(
    @Param('organizationId') organizationId: string,
    @Param('memberId') memberId: string,
  ) {
    const member =
      await this.revstackOrganizationMembersService.deleteOrganizationMember(
        memberId,
      );
    return successResponse(member, {
      message: 'member deleted',
    });
  }

  @Get('members/invite/accept/:token')
  @ApiOperation({ description: 'accept organization member invite' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'token', type: String })
  async acceptOrganizationMemberInvite(
    @Param('organizationId') organizationId: string,
    @Param('token') token: string,
  ) {
    const member = await this.revstackOrganizationMembersService.acceptInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite accepted',
    });
  }

  @Get('members/invite/reject/:token')
  @ApiOperation({ description: 'reject organization member invite' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'token', type: String })
  async rejectOrganizationMemberInvite(
    @Param('organizationId') organizationId: string,
    @Param('token') token: string,
  ) {
    const member = await this.revstackOrganizationMembersService.rejectInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite rejected',
    });
  }

  @Get('members/:memberId')
  @ApiOperation({ description: 'get organization member by id' })
  @ApiParam({ name: 'organizationId', type: String })
  @ApiParam({ name: 'memberId', type: String })
  async getOrganizationMember(
    @Param('organizationId') organizationId: string,
    @Param('memberId') memberId: string,
  ) {
    const member = await this.revstackOrganizationMembersService.getMemberById(
      memberId,
    );
    return successResponse(member);
  }

  @Get('/settlements/:organizationId')
  async listSettlements(
    @Query() query: PaginationQueryDto,
    @Param('organizationId') organizationId: string,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      ownerId: organizationId,
    });
    const resp = await this.settlementService.listSettlements({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('pos-terminals')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({ description: 'Get all pos terminals for an organization' })
  async getOrgPosTerminals(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const posTerminals = await this.revstackPosService.listOrgPosTerminals({
      query,
      organizationId,
    });

    return successResponse(posTerminals);
  }

  @Get('org-customers')
  @ApiParam({ name: 'organizationId', type: String })
  @ApiOperation({ summary: 'Get total customers for an organization' })
  async getTotalOrgCustomers(@Param('organizationId') organizationId: string) {
    const response = await this.revstackOrgService.getTotalOrgCustomers(
      organizationId,
    );
    return successResponse(response);
  }

  @Get('/bank-accounts')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiOperation({
    summary: 'An endpoint to list bank accounts for an organization',
  })
  async listBankAccounts(@Param('organizationId') organizationId: string) {
    const response = await this.revstackOrgService.listBankAccounts(
      organizationId,
    );
    return successResponse(response);
  }

  @Put('/bank-account')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: CreateRevstackBusinessBankAccountDto,
  })
  @ApiOperation({
    summary: 'An endpoint to add bank account to an organization',
  })
  async createBankAccountInfo(
    @Param('organizationId') organizationId: string,
    @Body() data: CreateRevstackBusinessBankAccountDto,
  ) {
    const response = await this.revstackOrgService.createBankAccountInfo(
      data,
      organizationId,
    );
    return successResponse(response);
  }

  @Post('/bank-account')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: UpdateRevstackBusinessBankAccountDto,
  })
  @ApiOperation({
    summary: 'An endpoint to update a bank account for an organization',
  })
  async updateBankAccountInfo(
    @Param('organizationId') organizationId: string,
    @Body() data: UpdateRevstackBusinessBankAccountDto,
  ) {
    const response = await this.revstackOrgService.updateBankAccountInfo(
      data,
      organizationId,
    );
    return successResponse(response);
  }

  @Delete('/bank-account')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: RevstackBusinessBankAccountDto,
  })
  @ApiOperation({
    summary:
      'An endpoint to remove a revstack bank account for an organization',
  })
  async removeBankAccountInfoById(
    @Param('organizationId') organizationId: string,
    @Body() data: RevstackBusinessBankAccountDto,
  ) {
    const response = await this.revstackOrgService.removeBankAccountInfoById({
      accountId: data.accountId,
      organizationId,
      otpCode: data.otpCode,
    });
    return successResponse(response);
  }

  @Get('/default-bank-account')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiOperation({
    summary: 'An endpoint to get the default bank account for an organization',
  })
  async getDefaultBankAccount(@Param('organizationId') organizationId: string) {
    const response = await this.revstackOrgService.getDefaultBankAccount(
      organizationId,
    );
    return successResponse(response);
  }

  @Post('/default-bank-account')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: RevstackBusinessBankAccountDto,
  })
  @ApiOperation({
    summary: 'An endpoint to set a default bank account for an organization',
  })
  async setDefaultBankAccount(
    @Param('organizationId') organizationId: string,
    @Body() data: RevstackBusinessBankAccountDto,
  ) {
    const response = await this.revstackOrgService.setDefaultBankAccountById({
      accountId: data.accountId,
      organizationId,
      otpCode: data.otpCode,
    });
    return successResponse(response);
  }

  @Post('/webhook/create')
  @ApiBody({
    type: CreateRevstackOrganizationWebhookWithoutOrgIdDto,
  })
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiOperation({
    summary: 'An endpoint to create a webhook for a revstack organization',
  })
  async createBusinessWebhook(
    @Param('organizationId') organizationId: string,
    @Body() data: CreateRevstackOrganizationWebhookWithoutOrgIdDto,
  ) {
    const response = await this.revstackOrgService.createOrgWebhook(
     {...data, organizationId},
    );
    const successful = response.webHookUrl ? true : false;
    return successResponse({successful, webhookUrl: response.webHookUrl});
  }
  
  @Put('/webhook')
  @ApiParam({
    type: String,
    name: 'organizationId',
  })
  @ApiBody({
    type: UpdateRevstackOrganizationWebhookWithoutOrgIdDto,
  }) 
  @ApiOperation({
    summary: 'An endpoint to update a webhook for a revstack organization',
  })
  async updateBusinessWebhook(
    @Param('organizationId') organizationId: string,
    @Body() data: UpdateRevstackOrganizationWebhookWithoutOrgIdDto,
  ) {
    const response = await this.revstackOrgService.updateOrgWebhook(
      {...data, organizationId}
    
    );
    const successful = response.webHookUrl ? true : false;
    return successResponse( {successful, webhookUrl: response.webHookUrl});
  }
}

@ApiBearerAuth()
@ApiTags('Revstack Organization')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/revstack/organization-invites')
export class RevstackOrganizationInviteController {
  constructor(
    private readonly revstackOrganizationMembersService: RevstackOrganizationMembersService,
  ) {}

  @Get('members/invite/accept/:token')
  @ApiOperation({ description: 'accept organization member invite' })
  @ApiParam({ name: 'token', type: String })
  async acceptOrganizationMemberInvite(@Param('token') token: string) {
    const member = await this.revstackOrganizationMembersService.acceptInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite accepted',
    });
  }

  @Get('members/invite/reject/:token')
  @ApiOperation({ description: 'reject organization member invite' })
  @ApiParam({ name: 'token', type: String })
  async rejectOrganizationMemberInvite(@Param('token') token: string) {
    const member = await this.revstackOrganizationMembersService.rejectInvite(
      token,
    );
    return successResponse(member, {
      message: 'member invite rejected',
    });
  }
}
