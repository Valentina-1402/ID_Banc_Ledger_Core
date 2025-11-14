import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { BaseAppExceptionsFilter } from 'src/core/exceptions';
import {
  CheckWalletCreditLimitDto,
  CheckWalletDebitLimitDto,
  CreateLedgerTransactionDto,
  CreateTransactionResponseDto,
  CreateWalletDto,
  CreateWalletResponseDto,
  GetAccountPairsResponseDto,
  RecordInflowDto,
  WaasAppAggregateWalletBalanceQueryDto,
} from './ledger.dto';
import { WaasService } from './waas.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { InitialExternalTransferPayload } from 'src/domain/wallet/dto/provider.dto';
import { UpdateWalletTransactionStatusDto } from 'src/domain/admin/wallet/dto';
import { KycProfileService } from 'src/domain/wallet/wallet-kyc/kyc-profile/kyc-profile.service';
import { CreateOrganizationKycProfileDto, CreateUserKycProfileDto, UpgradeUserKycProfileDto } from 'src/domain/wallet/wallet-kyc/kyc-profile/dto';
import { VerificationResponseDto } from 'src/domain/wallet/wallet-kyc/qore-id/dto';
// import { schoolableTransactionCallback } from 'src/core/http/http-client.service';

@ApiSecurity({
  'x-api-key': [],
})
@ApiTags('app/waas')
@UseFilters(BaseAppExceptionsFilter)
@Controller('app/waas')
export class WaasController {
  constructor(private readonly wassService: WaasService, private readonly kycProfileService: KycProfileService) {}
  @ApiBody({
    type: CreateWalletDto,
  })
  @ApiResponse({
    type: CreateWalletResponseDto,
  })
  @Post('/wallet/create')
  async createWallet(@Body() body: CreateWalletDto) {
    const resp = await this.wassService.createWallet(body);

    return successResponse(resp);
  }

  @Post('/wallet/initiate-funds-transfers')
  async initiateExternalTransfer(
    @Body() payload: InitialExternalTransferPayload,
  ) {
    const resp = await this.wassService.initiateExternalBankTransfer(payload);

    return successResponse(resp);
  }

  @Post('/wallet/record/inflow')
  async recordInflow(@Body() payload: RecordInflowDto) {
    const resp = await this.wassService.handleInflow(payload);

    return successResponse(resp);
  }

  @Post('/wallet/record/wallet-to-wallet')
  async recordWalletToWallet(@Body() payload: any) {
    const resp = await this.wassService.recordWalletToWalletTransfer(payload);

    return successResponse(resp);
  }

  @Post('transaction/update-status')
  async updateWalletTranactionStatus(
    @Body() payload: UpdateWalletTransactionStatusDto,
  ) {
    await this.wassService.updateTransactionStatus(payload);

    return {
      message: 'Transaction status updated',
    };
  }

  @ApiResponse({
    type: GetAccountPairsResponseDto,
  })
  @Get('ledger/account/pairs/:mainAccountNumber')
  async getLedgerAccountPairs(
    @Param('mainAccountNumber') mainAccountNumber: string,
  ) {
    const resp = await this.wassService.getLedgerAccountPairs({
      mainAccountNumber,
    });
    return successResponse(resp);
  }

  @Get('ledger/account/:ledgerAccountNumber')
  async getLedgerAccount(
    @Param('ledgerAccountNumber') ledgerAccountNumber: string,
  ) {
    const resp = await this.wassService.getLedgerAccount({
      accountNumber: ledgerAccountNumber,
    });

    return successResponse(resp);
  }

  @ApiBody({
    type: CreateLedgerTransactionDto,
  })
  @ApiResponse({
    type: CreateTransactionResponseDto,
  })
  @Post('/ledger/transaction/create')
  async createLedgerTransaction(@Body() body: CreateLedgerTransactionDto) {
    const resp = await this.wassService.createTransaction(body);

    return successResponse(resp);
  }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: WaasAppAggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.wassService.sumWalletBalances(query);

    return successResponse(resp);
  }

  @ApiBody({
    type: CheckWalletCreditLimitDto,
  })
  @Post('/kyc/check-credit-limit')
  async checkWalletCreditLimit(@Body() body: CheckWalletCreditLimitDto) {
    await this.wassService.checkMaxDailyCumulativeCreditLimit(body);

    return successResponse({
      message: 'No Issues'
    });
  }

  @ApiBody({
    type: CheckWalletDebitLimitDto,
  })
  @Post('/kyc/check-debit-limit')
  async checkWalletDebitLimit(@Body() body: CheckWalletDebitLimitDto) {
    await this.wassService.checkKycLimitByWalletId(body.walletId, body.txAmount);

    return successResponse({
      message: 'No Issues'
    });
  }



  @Post('/kyc/create-customer-profile')
  @ApiBody({
    type: CreateUserKycProfileDto,
    description: 'Create customer profile (Tier one)',
  })
  @ApiOperation({
    summary: 'Create customer profile (Tier one)',
    description: 'Create customer profile (Tier one)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async createCustomerProfile(@Body() data: CreateUserKycProfileDto) {
    const response = await this.kycProfileService.createUserKycProfile(data);
    return successResponse(response);
  }

  @Post('/kyc/upgrade-customer-profile')
  @ApiBody({
    type: UpgradeUserKycProfileDto,
    description: 'Upgrade customer profile (Tier two and Tier three)',
  })
  @ApiOperation({
    summary: 'Upgrade customer profile (Tier two and Tier three)',
    description: 'Upgrade customer profile (Tier two and Tier three)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async upgradeCustomerProfile(@Body() data: UpgradeUserKycProfileDto) {
    const response = await this.kycProfileService.upgradeUserKycProfile(data);
    return successResponse(response);
  } 

  @Post('/kyc/create-organization-profile')
  @ApiBody({
    type: CreateOrganizationKycProfileDto,
    description: 'Create organization profile (Tier three)',
  })
  @ApiOperation({
    summary: 'Create organization profile (Tier three)',
    description: 'Create organization profile (Tier three)',
  })
  @ApiResponse({
    type: VerificationResponseDto,
  })
  async createOrganizationProfile(@Body() data: CreateOrganizationKycProfileDto) {
    const response = await this.kycProfileService.createOrganizationKycProfile(data);
    return successResponse(response);
  }

  @Get('/kyc/get-customer-profile/:userId')
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    required: true,
    type: String,
  })
  @ApiOperation({
    summary: 'Get customer current wallet profile level',
    description: 'Get customer current wallet profile level',
  })
  async getCustomerProfile(@Param('userId') userId: string) {
    const response = await this.kycProfileService.getUserKycProfileByUserId(userId);
    return successResponse(response);
  }

  @Get('/kyc/get-organization-profile/:organizationId')
  @ApiParam({
    name: 'organizationId',
    description: 'Organization ID',
    required: true,
    type: String,
  })
  @ApiOperation({
    summary: 'Get organization current wallet profile level',
    description: 'Get organization current wallet profile level',
  })
  async getOrganizationProfile(@Param('organizationId') organizationId: string) {
    const response = await this.kycProfileService.getOrganizationKycProfile({
        organizationId,
    });
    return successResponse(response);
  }


  @Get('open/test')
  async testFn() {
    // await schoolableTransactionCallback({
    //   accountNumber: '111111111',
    //   amount: 10,
    //   payload: {},
    //   type: 'outflow',
    //   reference: '47c9ec66-44a5-48be-9cf9-99aee39c3b58',
    //   status: 'successful',
    //   provider: 'grupp',
    // });
    return {
      status: 'Seen',
    };
  }
}
