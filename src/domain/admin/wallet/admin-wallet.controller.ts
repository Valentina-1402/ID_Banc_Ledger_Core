import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseFilters,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  // ApiOperation,
  // ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from 'src/core/exceptions';
import {
  HttpResourceQuery,
  PaginationQueryDto,
  VirtualAccountInflowPaginationQueryDto,
  VirtualAccountOutflowPaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import {
  AccountLienBalancesResponseDto,
  AccruedInterestResponseDto,
  AddAccountLienDto,
  AddAccountLienResponseDto,
  AddWalletToProfileDto,
  AddWalletToProfileResponseDto,
  // ActivateOverdraftForWalletDto,
  AggregateOverdraftWalletInterestQueryDto,
  AggregateOverdraftWalletInterestQueryResponseDto,
  AggregateWalletBalanceQueryDto,
  ApproveKycDto,
  AssignOverdraftProfileDto,
  BlockAccountPayload,
  ChargeWalletDto,
  CreateGenericKycDto,
  CreateOverdraftProfileDto,
  CreatePayrollChargeProfileDto,
  CreatePayrollChargeProfileResponseDto,
  CreatePayrollProfileDto,
  CreatePayrollProfileResponse,
  CreateVirtualAccountProfileDto,
  CreateWalletProfileDto,
  FundWalletDto,
  InternalTransactionResponse,
  OverdraftMetricsResponseDto,
  OverdraftProfileDto,
  OverdraftWalletMetricsQueryDto,
  OverdraftWalletMetricsResponseDto,
  RemoveAccountLienDto,
  RemoveAccountLienResponseDto,
  RemoveWalletFromProfileDto,
  RemoveWalletFromProfileResponseDto,
  UnAssignOverdraftProfileDto,
  UnblockAccountPayload,
  UpdateOverdraftProfileDto,
  UpdateOverdraftWalletDto,
  UpdateSupabaseTransactionStatusDto,
  UpdateVirtualAccountProfileDto,
  UpdateWalletProfileDto,
  UpdateWalletTransactionStatusDto,
  WalletProfileDto,
} from './dto';
import { AdminWalletService } from './admin-wallet.service';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { PoolWalletTransactionsPaginationQueryDto } from 'src/domain/wallet/dto/provider.dto';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { GruppService } from 'src/domain/wallet/wallet-providers/grupp/grupp.service';
import {
  TransactionListQueryPayload,
  TransactionListResponseData,
} from 'src/domain/wallet/wallet-providers/grupp/grupp.types';
// import { successResponse } from 'src/core/http/responses/common.response';
import { WalletOverdraftService } from 'src/domain/wallet/wallet-overdraft/wallet-overdraft.service';
import { successResponse } from 'src/core/http/responses/common.response';
import { WalletStatus } from 'src/core/types/enums';
import { SterlingService } from 'src/domain/wallet/wallet-providers/sterling/sterling.service';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { TransactionService } from 'src/domain/ledger/transaction/transaction.service';
import {
  DestroyDynamicVirtualAccountDto,
  BlockStaticVirtualAccountDto,
} from 'src/domain/wallet/wallet-providers/sterling/sterling.types';
import { WalletOverdraftProfileService } from 'src/domain/wallet/wallet-overdraft/wallet-overdraft-profile';
import { PayrollService } from 'src/domain/payroll/payroll.service';
import { TransactionSessionService } from 'src/domain/wallet/transaction-session.service';
import { WalletProfileService } from 'src/domain/wallet/wallet-profile.service';
import { KycProfileService } from 'src/domain/wallet/wallet-kyc/kyc-profile/kyc-profile.service';

@Controller('admin/wallet')
@ApiTags('admin/wallet')
@ApiBearerAuth()
@ApiBasicAuth()
@UseFilters(BaseAppExceptionsFilter)
export class AdminWalletController {
  constructor(
    private readonly adminWalletService: AdminWalletService,
    private readonly walletTransactionService: WalletTransactionService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    private readonly payedService: PayedService,
    private readonly gruppService: GruppService,
    private readonly overdraftService: WalletOverdraftService,
    private readonly sterlingService: SterlingService,
    private readonly accountService: AccountService,
    private readonly transactionService: TransactionService,
    private readonly overdraftProfileService: WalletOverdraftProfileService,
    private readonly payrollService: PayrollService,
    private readonly transactionSessionService: TransactionSessionService,
    private readonly walletProfileService: WalletProfileService,
    private readonly walletKycService: KycProfileService
  ) {}

  // @ApiResponse({
  //   type: CreatePosProfileResponse,
  // })
  @ApiBody({
    type: ChargeWalletDto,
  })
  @Post('/charge-wallet')
  async chargeWallet(
    @Body() body: ChargeWalletDto,
  ): Promise<InternalTransactionResponse> {
    const resp = await this.adminWalletService.chargeWallet(body);

    return {
      transactionId: resp.txId,
      successful: resp.successful,
    };
  }

  @ApiBody({
    type: FundWalletDto,
  })
  @Post('/fund-wallet')
  async fundWallet(
    @Body() body: FundWalletDto,
  ): Promise<InternalTransactionResponse> {
    const resp = await this.adminWalletService.fundWallet(body);

    return {
      transactionId: resp.txId,
      successful: resp.successful,
    };
  }

  @Get('/transactions')
  async listTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.walletTransactionService.listWalletTransactions({
      queryInput,
    });

    return resp;
  }

  @Get('/list-wallets')
  async listWallets(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.adminWalletService.listWallets({
      queryInput,
    });

    return resp;
  }

  @Get('/transaction-limits')
  async listTransactionLimits(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.transactionLimitService.listTransactionLimits({
      queryInput,
    });

    return resp;
  }

  @Post('transaction/reverse/:txId')
  async reverseTransaction(@Param('txId') txId: string) {
    await this.walletService.reverseTransaction({
      txId,
    });

    return {
      message: 'Transaction reversed',
    };
  }

  @Post('transaction/grupp/reverse/:txId')
  async reverseGruppTransaction(@Param('txId') txId: string) {
    await this.gruppService.reverseTransaction({
      transactionId: txId,
    });

    return {
      message: 'Transaction reversed',
    };
  }

  @Post('transaction/grupp/force-reverse/:reversalTxId')
  async forceReverseGruppTransaction(@Param('reversalTxId') reversalTxId: string) {
    await this.gruppService.forceReversal({
      reversalTxId: reversalTxId,
    });

    return {
      message: 'Transaction reversed',
    };
  }

  @Post('transaction/create-reversal-tx/:mainTranactionId')
  async createReversalTransaction(
    @Param('mainTranactionId') mainTransactionId: string,
  ) {
    const id = await this.walletService.createReversalForExternalOutflow({
      transactionId: mainTransactionId,
    });

    return {
      message: 'Reverse Transaction created',
      reversalTransactionId: id,
    };
  }

  @Get('/transactions/reversal-list')
  async listTransactionReversals(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      reversedTxId: {
        $ne: null,
      },
    });

    const resp = await this.walletTransactionService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Patch('transaction/update-status')
  async updateWalletTranactionStatus(
    @Body() payload: UpdateWalletTransactionStatusDto,
  ) {
    await this.walletTxService.updateTransactionStatus({
      txId: payload.transactionId,
      status: payload.status,
    });

    return {
      message: 'Transaction status updated',
    };
  }

  @Patch('/supabase-transactions/update-status')
  async updateSupabaseTranactionStatus(
    @Body() payload: UpdateSupabaseTransactionStatusDto,
  ) {
    const type = payload.transactionType === 'inflow' ? 'inflow' : 'outflow';
    await this.walletService.updateSupabaseVirtualAccountTransactionStatus({
      transactionId: payload.transactionId,
      status: payload.status,
      type,
    });

    return {
      message: 'Transaction status updated',
    };
  }

  @Get('/pool-wallet/transactions')
  async listPoolWalletTransactions(
    @Query() query: PoolWalletTransactionsPaginationQueryDto,
  ) {
    const resp = await this.payedService.listPoolWalletTransactions(query);

    return resp;
  }

  @Get('/pool-wallet/balance')
  async listPoolWalletBalance(@Query('type') type: string) {
    const resp = await this.payedService.listPoolWalletBalance(type);

    return resp;
  }

  @Get('/payed/external-transaction/:transactionId')
  async getPayedExternalWalletTransactions(
    @Query('transactionId') transactionId: string,
  ) {
    const resp = await this.payedService.getPayedExternalOutflowTransaction({
      transactionId,
    });

    return resp;
  }

  @Get('/supabase-transactions/inflow')
  async listSupabaseInflowTransaction(
    @Query() query: VirtualAccountInflowPaginationQueryDto,
  ) {
    const resp = await this.walletService.listEntireVirtualAccountInflow({
      pagination: {
        pagenNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 50,
        order: query.order ?? 'OLDEST_FIRST',
      },
      virtualAccountNumber: query.providerAccountNumber ?? undefined,
      status: query.status ?? undefined,
    });

    return resp;
  }

  @Get('/supabase-transactions/outflow')
  async listSupabaseOutflowTransaction(
    @Query() query: VirtualAccountOutflowPaginationQueryDto,
  ) {
    const resp = await this.walletService.listEntireVirtualAccountOutflow({
      pagination: {
        pagenNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 50,
        order: query.order ?? 'OLDEST_FIRST',
      },
      internalAccountNumber: query.internalAccountNumber ?? undefined,
      status: query.status ?? undefined,
    });

    return resp;
  }

  @Post('/supabase-transaction/inflow/retry/:supabaseTransactionId')
  async virtualAccountInflow(
    @Param('supabaseTransactionId') supabaseTransactionId: string,
  ) {
    const resp = await this.walletService.retryVirtualAccountInflow({
      transactionId: supabaseTransactionId,
      type: 'inflow',
    });

    return resp;
  }

  @Get('user-balances/:accountNumber')
  async getUserBalances(@Param('accountNumber') accountNumber: string) {
    const balances = await this.walletService.getUserBalances(accountNumber);

    return balances;
  }

  @Get('grupp-provider/balance')
  async getGruppBalances() {
    const balances = await this.gruppService.getWalletBalance();

    return balances;
  }

  @ApiResponse({
    type: TransactionListResponseData,
  })
  @Get('grupp-provider/list-transactions')
  async listGruppTransaction(@Query() query: TransactionListQueryPayload) {
    const transactions = await this.gruppService.listWalletTransaction(query);

    return transactions;
  }

  @Get('grupp-provider/list-banks')
  async listBanks() {
    const banks = await this.gruppService.listBanks();

    return banks;
  }

  // @Get('/filter-wallet-by-prefix/:prefix')
  // @ApiParam({ type: String, name: 'prefix', example: '868' })
  // @ApiOperation({
  //   description: 'An endpoint to filter wallets by 868 or 844 account numbers',
  // })
  // async filterWallets(
  //   @Query() query: PaginationQueryDto,
  //   @Param('prefix') prefix: string,
  // ) {
  //   const queryInput = HttpResourceQuery.extractQuery(query);

  //   const response = await this.adminWalletService.filterWalletByPrefix(
  //     prefix,
  //     {
  //       queryInput,
  //     },
  //   );
  //   return response;
  // }

  @Get('/virtual-balance/aggregate')
  async sumVirtualWalletBalances(
    @Query() query: AggregateWalletBalanceQueryDto,
  ) {
    const resp = await this.adminWalletService.sumWalletBalances(query);

    return resp;
  }

  @Get('/overdraft/list-wallets')
  async listOverdraftWallets(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.overdraftService.listOverdraftWallets({
      queryInput,
    });

    return resp;
  }

  @Get('/overdraft/list-transactions')
  async listOverdraftTransactions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.overdraftService.listOverdraftTransactions({
      queryInput,
    });

    return resp;
  }

  @ApiResponse({
    type: AggregateOverdraftWalletInterestQueryResponseDto,
  })
  @Get('/overdraft/interest/aggregate')
  async aggregrateOverdraftInterest(
    @Query() query: AggregateOverdraftWalletInterestQueryDto,
  ) {
    const resp = await this.overdraftService.sumOverdraftInterest({
      status: query.status,
      profileId: query.overdraftProfileId,
    });

    return resp;
  }

  @ApiResponse({
    type: AccruedInterestResponseDto,
  })
  @Get('/overdraft/interest/by-wallet/:walletId')
  async getOverdraftInterest(@Param('walletId') walletId: string) {
    const resp = await this.overdraftService.getOverdraftWallet({
      walletId,
    });

    if (!resp) {
      throw new AppInputException('Wallet may not be an overdraft wallet type');
    }

    return {
      interest: resp.interestBalance,
    };
  }

  @Patch('/overdraft/update-wallet')
  async updateOverdraftWallet(@Body() body: UpdateOverdraftWalletDto) {
    await this.overdraftService.updateOverdraftWallet(body);

    return {
      message: 'Overdraft wallet updated',
    };
  }

  @Patch('/overdraft/sesstion/start/:walletId')
  async startOverdraftSession(@Param('walletId') walletId: string) {
    await this.overdraftService.updateInterestSession({
      walletId,
      status: 'start',
    });

    return {
      message: 'Overdraft wallet updated',
    };
  }

  @Patch('/overdraft/sesstion/pause/:walletId')
  async pauseOverdraftSession(@Param('walletId') walletId: string) {
    await this.overdraftService.updateInterestSession({
      walletId,
      status: 'pause',
    });

    return {
      message: 'Overdraft wallet updated',
    };
  }

  // @Patch('/overdraft/activate-for-wallet')
  // async activateOverdraftForWallet(
  //   @Body() body: ActivateOverdraftForWalletDto,
  // ) {
  //   await this.overdraftService.activateOverdraft(body);

  //   return {
  //     message: 'Overdraft wallet created',
  //   };
  // }

  @ApiBody({
    type: CreateOverdraftProfileDto,
  })
  @Post('/overdraft/profile/create')
  async createOverdraftProfile(@Body() body: CreateOverdraftProfileDto) {
    const resp = await this.overdraftProfileService.createOverdraftProfile(
      body,
    );

    return resp;
  }

  @ApiBody({
    type: UpdateOverdraftProfileDto,
  })
  @Patch('/overdraft/profile/update')
  async updateOverdraftProfile(@Body() body: UpdateOverdraftProfileDto) {
    await this.overdraftProfileService.updateOverdraftProfile(body);

    return {
      message: 'Overdraft profile updated',
    };
  }

  @Get('/overdraft/profile/list')
  async listOverdraftProfiles(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.overdraftProfileService.listOverdraftWalletProfiles(
      {
        queryInput,
      },
    );

    return resp;
  }

  @Get('/overdraft/profile/by-id/:profileId')
  @ApiResponse({
    type: () => OverdraftProfileDto
  })
  async getOverdraftProfileById(@Param('profileId') profileId: string) {
    const resp = await this.overdraftProfileService.getOverdraftProfileById(
      {
        profileId,
      },
    );

    return resp;
  }

  @ApiBody({
    type: AssignOverdraftProfileDto,
  })
  @Patch('/overdraft/profile/assign')
  async assignOverdraftProfile(@Body() body: AssignOverdraftProfileDto) {
    await this.overdraftProfileService.assignProfileToWallet(body);

    return {
      message: 'Overdraft profile assigned',
    };
  }

  @ApiBody({
    type: UnAssignOverdraftProfileDto,
  })
  @Patch('/overdraft/profile/un-assign')
  async unAssignOverdraftProfile(@Body() body: UnAssignOverdraftProfileDto) {
    await this.overdraftProfileService.unAssignProfileFromWallet(body);

    return {
      message: 'Overdraft profile removed from wallet',
    };
  }

  @ApiResponse({
    type: OverdraftMetricsResponseDto,
  })
  @Get('/overdraft/metrics')
  async overdraftMetrics(@Query('overdraftProfileId') overdraftProfileId?: string) {
    const resp = await this.overdraftService.aggregateOverdraftValues({
      profileId: overdraftProfileId
    });

    return resp;
  }

  @ApiResponse({
    type: OverdraftWalletMetricsResponseDto,
  })
  @Get('/overdraft/wallet-metrics')
  async overdraftWalletMetrics(@Query() query: OverdraftWalletMetricsQueryDto) {
    const resp = await this.overdraftService.overdraftMetrics(query);

    return resp;
  }

  @Get('/overdraft/defaulting/list')
  async listDefaultingOverdraftWalets(@Query() query: PaginationQueryDto) {
    const resp = await this.overdraftService.listDefaultingWallets({
      query,
    });

    return resp;
  }

  @Get('/child-with-multiple-cards')
  @ApiOperation({
    summary: 'An endpoint to get childs with more than one cards',
  })
  @ApiQuery({
    type: Number,
    name: 'limit',
    required: true,
    example: 100,
  })
  @ApiQuery({
    type: Number,
    name: 'page',
    required: true,
    example: 1,
  })
  async listChildWithMultipleWallets(
    @Query() query: { limit: number; page: number },
  ) {
    query.limit = query.limit ?? 100;
    query.page = query.page ?? 1;
    const response =
      await this.adminWalletService.listChildrenWithMultipleWallets(query);
    return response;
  }

  @Post('block')
  async blockAccount(@Body() body: BlockAccountPayload) {
    await this.walletService.setAccountStatus({
      accountNumber: body.accountNumber,
      status: WalletStatus.BLOCKED,
    });

    return successResponse({
      success: true,
    });
  }

  @Post('unblock')
  async unBlockAccount(@Body() body: UnblockAccountPayload) {
    await this.walletService.setAccountStatus({
      accountNumber: body.accountNumber,
      status: WalletStatus.ACTIVE,
    });

    return successResponse({
      success: true,
    });
  }

  @Get('/virtual-account/list')
  async listVirtualAccountSessions(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.adminWalletService.listVirtualAccountSessions({
      queryInput,
    });

    return resp;
  }

  @Post('virtual-account/profile/create')
  async createVirtualAccountProfile(
    @Body() body: CreateVirtualAccountProfileDto,
  ) {
    const resp = await this.sterlingService.createVirtualAccountProfile(body);
    return resp;
    // return successResponse(resp);
  }

  @Post('virtual-account/profile/update')
  async updateVirtualAccountProfile(
    @Body() body: UpdateVirtualAccountProfileDto,
  ) {
    await this.sterlingService.updateVirtualAccountProfile(body);

    return successResponse({
      message: 'Profile updated',
    });
  }

  @Post('virtual-account/profile/secret-key/rotate/:virtualAccountProfileId')
  async rotateVirtualAccountProfileKey(
    @Param('virtualAccountProfileId') virtualAccountProfileId: string,
  ) {
    const resp = await this.sterlingService.rotateSecretKey({
      virtualAccountProfileId,
    });

    return resp;
    // return successResponse(resp);
  }

  @Get('/virtual-account/profile/list')
  async listDynamicVirtualAccounts(@Query() query: PaginationQueryDto) {
    const queryInput = HttpResourceQuery.extractQuery(query);

    const resp = await this.adminWalletService.listVirtualAccountProfiles({
      queryInput,
    });

    return resp;
  }

  @ApiBody({
    type: DestroyDynamicVirtualAccountDto,
  })
  @Post('/sterling/virtual-account/dynamic/destroy')
  async destroyDynamicVirtualAccount(
    @Body() body: DestroyDynamicVirtualAccountDto,
  ) {
    await this.sterlingService.expireDynamicAccount(body.accountNumber);
    console.log(body);

    return {
      message: 'virtual account blocked',
    };
  }

  @ApiBody({
    type: BlockStaticVirtualAccountDto,
  })
  @Post('/sterling/virtual-account/static/block')
  async blockStaticVirtualAccount(@Body() body: BlockStaticVirtualAccountDto) {
    await this.sterlingService.blockStaticVirtualAccount(body.accountNumber);
    console.log(body);

    return {
      message: 'virtual account blocked',
    };
  }

  @Get('/sterling/virtual-account/transactions/:virtualAccountProfileId')
  async listPosProfiles(
    @Param('virtualAccountProfileId') virtualAccountProfileId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $or: [
        {
          clientRef: {
            $ilike: `${virtualAccountProfileId}__%`,
          },
        },
        {
          clientRef: {
            $ilike: `${virtualAccountProfileId}_x_%`,
          },
        },
      ],
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get(
    '/sterling/virtual-account/transactions/:virtualAccountProfileId/:virtualAccountNumber',
  )
  async listVirtualAccountTransactionsByVirtualAccountNumber(
    @Param('virtualAccountProfileId') virtualAccountProfileId: string,
    @Param('virtualAccountNumber') virtualAccountNumber: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $or: [
        {
          clientRef: {
            $ilike: `${virtualAccountProfileId}__${virtualAccountNumber}%`,
          },
        },
        {
          clientRef: {
            $ilike: `${virtualAccountProfileId}_x_${virtualAccountNumber}%`,
          },
        },
      ],
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/sterling/virtual-account/transaction/by-id/:walletTransactionId')
  async getVirtualAccountTransactionById(
    @Param('walletTransactionId') walletTransactionId: string,
  ) {
    const resp = await this.walletTxService.getWalletTransactionById(
      walletTransactionId,
    );

    return resp;
  }

  @Get('/virtual-account/settlements/:virtualAccountProfileId')
  async listVirtualAccountSettlements(
    @Param('virtualAccountProfileId') virtualAccountProfileId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const resp = await this.sterlingService.listVirtualAccountSettlements({
      query,
      virtualAccountProfileId,
    });

    return resp;
  }

  @Get('/virtual-account/transactions-by-settlement/:settlementId')
  async getTransactionForSettlement(
    @Param('settlementId') settlementId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      posSettlementTag: {
        $ilike: `%_${settlementId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/transactions-by-settlement-group/:settlementGroupId')
  async getTransactionBySettlementGroup(
    @Param('settlementGroupId') settlementGroupId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_${settlementGroupId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  @Get('/ledger/wallet/accounts/:mainAccountNumber')
  async listWalletAccounts(@Param('mainAccountNumber') accountNumber: string) {
    const accountPairs = await this.accountService.getWalletAccounts({
      mainAccountNumber: accountNumber,
    });

    return accountPairs;
  }

  @Get('/ledger/transaction-blocks/:accountNumber')
  async listAccountBlocks(@Param('accountNumber') accountNumber: string) {
    const txBlocks = await this.accountService.listTransactionBlocks({
      accountNumber,
    });

    return txBlocks;
  }

  @Get('/ledger/transactions-by-blockId/:blockId')
  async listTransactionsByBlockId(@Param('blockId') blockId: string) {
    const txLists = await this.transactionService.getJournalEntries(blockId);

    return txLists;
  }

  @Get('/ledger/transactions-by-account/:accountNumber')
  async listWalletTransactions(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      accountNumber,
    });

    const walletTransactions =
      await this.transactionService.listLedgerTransactions({
        queryInput: mergedInput,
      });

    return walletTransactions;
  }

  @ApiResponse({
    type: CreatePayrollChargeProfileResponseDto,
  })
  @ApiBody({
    type: CreatePayrollChargeProfileDto,
  })
  @Post('/payroll/charge-profile')
  async createIposChargeProfile(
    @Body() body: CreatePayrollChargeProfileDto,
  ): Promise<CreatePayrollChargeProfileResponseDto> {
    const resp = await this.adminWalletService.createPosChargeProfile(body);

    return {
      id: resp.id,
    };
  }

  @Post('/payroll/profile/:organizationId')
  @ApiResponse({
    type: CreatePayrollProfileResponse,
  })
  @ApiBody({
    type: CreatePayrollProfileDto,
  })
  async createPayrollProfile(
    @Body() body: CreatePayrollProfileDto,
    @Param('organizationId') organizationId: string,
  ) {
    return this.payrollService.createPayrollProfile({
      ...body,
      organizationId,
    });
  }

  @Get('/transaction-session/list')
  async transactionSession(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.transactionSessionService.listTransactionSessions({
      queryInput,
    });

    return resp;
  }

  @Post('/lien/add')
  @ApiResponse({
    type: AddAccountLienResponseDto,
  })
  @ApiBody({
    type: AddAccountLienDto,
  })
  async addAccountLien(
    @Body() body: AddAccountLienDto,
  ) {
    return this.adminWalletService.lienAdd(body);
  }

  @Post('/lien/remove')
  @ApiResponse({
    type: RemoveAccountLienResponseDto,
  })
  @ApiBody({
    type: RemoveAccountLienDto,
  })
  async removeAccountLien(
    @Body() body: RemoveAccountLienDto,
  ) {
    await this.adminWalletService.lienRemove(body);

    return {}
  }

  @ApiResponse({
    type: AccountLienBalancesResponseDto,
  })
  @Get('/lien/balance/:ledgerAccountNumber')
  async getWalletLienBalance(
    @Param('ledgerAccountNumber') ledgerAccountNumber: string,
  ) {
    const resp = await this.adminWalletService.getWalletLienBalance({
      ledgerAccountNumber
    });

    return resp;
  }

  @Get('/lien/list')
  async listLien(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.adminWalletService.listLiens({
      queryInput,
    });

    return resp;
  }

  @Post('/profile/create')
  @ApiResponse({
    type: WalletProfileDto,
  })
  @ApiBody({
    type: CreateWalletProfileDto,
  })
  async createProfile(
    @Body() body: CreateWalletProfileDto,
  ) {
    return this.walletProfileService.createProfile(body);
  }

  @Patch('/profile/update')
  @ApiResponse({
    type: WalletProfileDto,
  })
  @ApiBody({
    type: UpdateWalletProfileDto,
  })
  async updateProfile(
    @Body() body: UpdateWalletProfileDto,
  ) {
    return this.walletProfileService.updateWalletProfile(body);
  }

  @Post('/profile/add-wallet')
  @ApiResponse({
    type: AddWalletToProfileResponseDto,
  })
  @ApiBody({
    type: AddWalletToProfileDto,
  })
  async addWalletToProfile(
    @Body() body: AddWalletToProfileDto,
  ) {
    return this.walletProfileService.addWalletToProfile(body);
  }

  @Post('/profile/remove-wallet')
  @ApiResponse({
    type: RemoveWalletFromProfileResponseDto,
  })
  @ApiBody({
    type: RemoveWalletFromProfileDto,
  })
  async removeWalletToProfile(
    @Body() body: RemoveWalletFromProfileDto,
  ) {
    return this.walletProfileService.removeWalletFromProfile(body);
  }

  @Get('/profile/list')
  async listWalletProfile(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.walletProfileService.listWalletProfiles({
      queryInput,
    });

    return resp;
  }

  @Get('/profile/check-default-profile/:walletId')
  async checkDefaultProfile(
    @Param('walletId') walletId: string,
  ) {
    const resp = await this.walletProfileService.isAddedToDefaultProfile({
      walletId,
    });

    return resp;
  }

  @Post('/kyc/create-generic')
  @ApiBody({
    type: CreateGenericKycDto,
  })
  async createGenericKyc(
    @Body() body: CreateGenericKycDto,
  ) {
    return this.walletKycService.createGenericKyc(body);
  }

  @Post('/kyc/approve')
  @ApiBody({
    type: ApproveKycDto,
  })
  async approveKyc(
    @Body() body: ApproveKycDto,
  ) {
    return this.walletKycService.approveKycRequest(body);
  }

  @Get('/kyc/list')
  async listWalletKyc(
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const resp = await this.walletKycService.listWalletKyc({
      queryInput,
    });

    return resp;
  }
 
}
