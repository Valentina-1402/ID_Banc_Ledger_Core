import {
  UseFilters,
  Controller,
  Query,
  Param,
  Get,
  Post,
  Body,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBasicAuth,
  ApiSecurity,
  ApiTags,
  ApiBody,
  ApiOperation,
} from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { PaginationQueryDto } from 'src/core/utils/paginator/query-dto';
import { TransactionByWalletDto } from 'src/domain/wallet/dto/wallet.dto';
import { SchoolablePayWalletService } from './wallet.service';
import {
  ApprovePendingTransferDto,
  ChangeFundsTransferRoleDto,
  CreateSchoolBusinessWalletDto,
  RejectPendingTransferDto,
  SendMoneyPayloadDto,
} from '../dto/schoolablepay.wallet.dto';
import { successResponse } from 'src/core/http/responses/common.response';
import { RequestWithAuthUser } from 'src/core/types/models/auth.representation';
import { SchoolAuth } from '../decorator/schoolauth.decorator';

@ApiBearerAuth()
@ApiBasicAuth()
@ApiSecurity({
  'x-api-key': [],
})
@ApiTags('app/schoolablepay/wallet')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/schoolablepay/wallet')
export class SchoolablePayWalletController {
  constructor(
    private readonly schoolablePayWalletService: SchoolablePayWalletService,
  ) {}

  @Get('transactions/business/:organizationId')
  async listBusinessWalletTransactions(
    @Param('organizationId') organizationId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.schoolablePayWalletService.listBusinessWalletTransactions({
      query,
      organizationId,
    });
  }

  @Get('payment-beneficiaries/:organizationId')
  async listPaymentBeneficiaries(
    @Param('organizationId') organizationId: string,
  ) {
    const res = await this.schoolablePayWalletService.listPaymentBeneficiaries({
      organizationId,
    });

    return successResponse(res);
  }

  @Get('business/:organizationId')
  async getBusinessWallet(@Param('organizationId') organizationId: string) {
    const res = await this.schoolablePayWalletService.getBusinessWallet({
      organizationId,
    });

    return successResponse(res);
  }

  @Post('/business/create-wallet')
  @ApiBody({ type: CreateSchoolBusinessWalletDto })
  @ApiOperation({ summary: 'Create School Business Wallet' })
  async createBusinessWallet(
    @Body() payload: CreateSchoolBusinessWalletDto,
    @Request() req: RequestWithAuthUser,
    @SchoolAuth() schoolId: string,
  ) {
    const response = await this.schoolablePayWalletService.createBusinessWalletForSchool(payload, schoolId,);

    return successResponse(response, {
      message: 'Business wallet created successfully.',
    });
  }

  @Post('/business/send-money')
  async sendMoney(
    @Body() payload: SendMoneyPayloadDto,
    @Request() req: RequestWithAuthUser,
  ) {
    await this.schoolablePayWalletService.sendMoneyFromBusinessWallet(
      payload,
      req.user.userId,
    );

    return successResponse({
      message: 'Funds transfer initiated.',
    });
  }

  @Post('/business/send-money/change-funds-transfer-role')
  async changeFundsTransferRole(
    @Body() payload: ChangeFundsTransferRoleDto,
    @Request() req: RequestWithAuthUser,
  ) { 
    await this.schoolablePayWalletService.changeFundsTransferRole({
      userId: req.user.userId,
      role: payload.fundsTransferRole,
      schoolId: payload.schoolId,
      employeeUserId: payload.employeeUserId,
    });

    return successResponse({
      message: 'Funds transfer initiated.',
    });
  }

  @Get('business/send-money/approvals')
  async listSendMoneyApprovals(
    @Query() query: PaginationQueryDto,
    @SchoolAuth() schoolId: string,
    @Request() req: RequestWithAuthUser,
  ) {
    const resp =
      await this.schoolablePayWalletService.listSendMoneyApprovalRecords({
        query,
        schoolId,
        userId: req.user.userId,
      });

    return resp;
  }

  @Post('/business/send-money/approveTransfer')
  async approvePendingTransfer(
    @Body() payload: ApprovePendingTransferDto,
    @Request() req: RequestWithAuthUser,
  ) {
    await this.schoolablePayWalletService.approvePendingWithdrawal({
      userId: req.user.userId,
      schoolId: payload.schoolId,
      withdrawalId: payload.pendingTransferId,
      transactionPin: payload.transactionPin,
    });

    return successResponse({
      message: 'Withdrawal Approved',
    });
  }

  @Post('/business/send-money/rejectTransfer')
  async rejectPendingTransfer(
    @Body() payload: RejectPendingTransferDto,
    @Request() req: RequestWithAuthUser,
  ) {
    await this.schoolablePayWalletService.rejectPendingWithdrawal({
      userId: req.user.userId,
      schoolId: payload.schoolId,
      withdrawalId: payload.pendingTransferId,
      transactionPin: payload.transactionPin,
    });

    return successResponse({
      message: 'Withdrawal Rejected',
    });
  }

  @Get('/list/banks')
  @ApiOperation({
    summary: 'An endpoint to list banks',
  })
  async listBanks() {
    const response = await this.schoolablePayWalletService.listBanks();
    return successResponse(response);
  }
}
