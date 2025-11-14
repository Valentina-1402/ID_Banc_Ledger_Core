/* eslint-disable @typescript-eslint/no-explicit-any */
import { InjectQueue } from '@nestjs/bull';
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseFilters,
  UseGuards,
  Query,
  Patch,
  UseInterceptors,
  Res,
  BadRequestException,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBasicAuth,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Queue } from 'bull';
import { BaseAppExceptionsFilter } from '../../core/exceptions/base.exception';
import {
  successResponse,
  StandardResponseDto,
} from '../../core/http/responses/common.response';
import { JwtApiKeyAuthGuard } from '../auth/guards/jwt-api-guard';
import { WalletService } from './wallet.service';
import { SentryInterceptor } from 'src/sentry.interceptor';
import {
  CreateWalletPayload,
  CreateWalletResponse,
  WalletList,
  WalletResponse,
  FundTransferPayload,
  WalletProviderList,
  SetAccountLimitPayload,
  UpdateWalletPayload,
  AssignPoolWalletPayload,
  ListAccountStatementDto,
  TransactionByWalletDto,
  UpdateWalletTransactionDto,
  FundAccountPayload,
} from './dto/wallet.dto';
import { WalletTransactionService } from './wallet-transaction/wallet-transaction.service';
import {
  HttpResourceQuery,
  PaginationQueryDto,
  WalletActivityPaginationQueryDto,
  WalletReportSummaryPaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { WalletActivityReportService } from './wallet-activity-report/wallet-activity-report.service';
import { Response } from 'express';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { AppInputException } from 'src/core/exceptions';

@Controller('wallet')
@ApiBearerAuth()
@ApiBasicAuth()
@ApiTags('wallet')
@UseInterceptors(SentryInterceptor)
@UseFilters(BaseAppExceptionsFilter)
export class WalletController {
  constructor(
    @InjectQueue('payed-queue') private readonly payedQueue: Queue,
    private readonly walletService: WalletService,
    private readonly walletTransactionService: WalletTransactionService,
    private readonly walletActivityService: WalletActivityReportService,
  ) {}

  @Post('create')
  // @UseGuards(JwtApiKeyAuthGuard)
  async createWallet(
    @Body() body: CreateWalletPayload,
    // @Request() req: RequestWithOrganizationUser,
  ): Promise<StandardResponseDto<CreateWalletResponse>> {
    const wallet = await this.walletService.createWallet(body, true);

    // initiate payed provider wallet linking here
    // this.payedQueue
    //   .add('payed-create-account-sync', {
    //     accountNumber: wallet.accountNumber,
    //     accountName: body.accountName,
    //   })
    //   .then(() => {
    //     console.log('create wallet job added to queue');
    //   })
    //   .catch((err) => {
    //     console.log('create wallet job failed', err);
    //   });

    return successResponse(wallet);
  }

  @Get('list/:ownerId')
  // @UseGuards(JwtApiKeyAuthGuard)
  async listWallets(
    @Param('ownerId') ownerId: string,
  ): Promise<StandardResponseDto<WalletList>> {
    const wallets = await this.walletService.listUserAccounts(ownerId);

    return successResponse({
      wallets,
    });
  }

  @Get('getById/:walletId')
  // @UseGuards(JwtApiKeyAuthGuard)
  async getWalletById(
    @Param('walletId') walletId: string,
  ): Promise<StandardResponseDto<WalletResponse>> {
    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    return successResponse(wallet);
  }

  @Get('getByAccountNumber/:accountNumber')
  // @UseGuards(JwtApiKeyAuthGuard)
  async getWalletByAccountNumber(
    @Param('accountNumber') accountNumber: string,
  ): Promise<StandardResponseDto<WalletResponse>> {
    const wallet = await this.walletService.getUserAccount(accountNumber);

    return successResponse(wallet);
  }

  @Post('fund')
  // @UseGuards(JwtApiKeyAuthGuard)
  async fundWallet(@Body() body: FundAccountPayload): Promise<
    StandardResponseDto<{
      success: boolean;
    }>
  > {
    if (process.env.NODE_ENV === 'development') {
      const success = await this.walletService.fundWallet(body);

      return successResponse({
        success,
      });
    } else {
      throw new AppInputException('Only on dev Environment')
    }

    // const success = await this.walletService.fundWallet(body);

    // return successResponse({
    //   success,
    // });
    
  }

  @Post('transfer')
  @UseGuards(JwtApiKeyAuthGuard)
  async fundTransfer(@Body() body: FundTransferPayload): Promise<
    StandardResponseDto<{
      success: boolean;
    }>
  > {
    const resp = await this.walletService.walletToWalletTransfer(body);

    return successResponse({
      success: resp.successful,
    });
  }

  @Get('transactions/account/:accountNumber')
  async listWalletTransaction(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseWithJoins<TransactionByWalletDto>> {
    return this.walletService.listWalletTransactionsByAccountNumber({
      query,
      accountNumber,
    });
  }

  @Get('transactions/by-owner/:ownerId')
  async listWalletTransactionByOwnerId(
    @Param('ownerId') ownerId: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      ownerId,
    });
    const resp = await this.walletTransactionService.listWalletTransactions({
      queryInput: mergedInput,
    });
    return resp;
  }

  @Get('transactions/by-organization/:organizationId')
  async listTransactionsByOrganizationId(
    @Param('accountNumber') accountNumber: string,
    @Query() query: PaginationQueryDto,
  ) {
    const queryInput = HttpResourceQuery.extractQuery(query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      $or: [
        {
          toAccountNumber: accountNumber,
        },
        {
          fromAccountNumber: accountNumber,
        },
      ],
    });
    const resp = await this.walletTransactionService.listWalletTransactions({
      queryInput: mergedInput,
    });
    return resp;
  }

  @Get('transactions/by-id/:transactionId')
  async getTransactionById(@Param('transactionId') txId: string) {
    const resp = await this.walletService.getWalletTransactionById(txId);

    return successResponse(resp);
  }

  @Get('transactions/by-client-ref/:clientRef')
  async getTransactionByClientRef(@Param('clientRef') clientRef: string) {
    const resp = await this.walletService.getTransactionStatusByExternalRef({
      clientRef,
    });

    return successResponse(resp);
  }

  @Get('transactions/by-external-ref/:externalRef')
  async getTransactionByExternalRef(@Param('externalRef') externalRef: string) {
    const resp = await this.walletService.getTransactionStatusByExternalRef({
      externalReference: externalRef,
    });

    return successResponse(resp);
  }

  @Get('providers/:accountNumber')
  @UseGuards(JwtApiKeyAuthGuard)
  async listWalletProviders(
    @Param('accountNumber') accountNumber: string,
  ): Promise<StandardResponseDto<WalletProviderList>> {
    const walletProviders = await this.walletService.listAccountProviders({
      accountNumber,
    });

    return successResponse({
      providers: walletProviders,
    });
  }

  @Post('limit')
  @UseGuards(JwtApiKeyAuthGuard)
  async setAccountLimit(@Body() body: SetAccountLimitPayload): Promise<
    StandardResponseDto<{
      success: boolean;
    }>
  > {
    await this.walletService.setAccountLimit({
      accountNumber: body.accountNumber,
      limitAmount: body.limitAmount,
    });

    return successResponse({
      success: true,
    });
  }

  @Patch('update')
  @UseGuards(JwtApiKeyAuthGuard)
  async updateWallet(
    @Body() body: UpdateWalletPayload,
  ): Promise<StandardResponseDto<WalletResponse>> {
    const wallet = await this.walletService.updateWallet(body);

    return successResponse(wallet);
  }

  @Post('pool/assign')
  @UseGuards(JwtApiKeyAuthGuard)
  async assignedPoolWallet(@Body() body: AssignPoolWalletPayload): Promise<
    StandardResponseDto<{
      success: boolean;
    }>
  > {
    await this.walletService.assignPoolWallet(body);

    return successResponse({
      success: true,
    });
  }

  @Get('pool/list/:organizationId')
  @UseGuards(JwtApiKeyAuthGuard)
  async listOrganizationPoolWallets(
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<any>> {
    await this.walletService.listOrganizationPoolWallets({
      organizationId,
    });

    return successResponse({
      success: true,
    });
  }

  @Get('dashboard/stat/:organizationId')
  @UseGuards(JwtApiKeyAuthGuard)
  async dashboardStats(
    @Param('organizationId') organizationId: string,
  ): Promise<StandardResponseDto<any>> {
    const totalWallets = await this.walletService.countOrganizationWallets(
      organizationId,
    );
    const inflowPoolWallet = await this.walletService.getPoolWalletByName({
      organizationId,
      name: 'inflow',
    });
    const outflowPoolWallet = await this.walletService.getPoolWalletByName({
      organizationId,
      name: 'outflow',
    });
    let inflowBalance = 0;
    let outflowBalance = 0;
    let organizationLedgerBalance = 0;

    if (inflowPoolWallet) {
      const infW = await this.walletService.getUserAccount(
        inflowPoolWallet.accountNumber,
      );
      inflowBalance = Number(infW.balance);
    }

    if (outflowPoolWallet) {
      const outfW = await this.walletService.getUserAccount(
        outflowPoolWallet.accountNumber,
      );
      outflowBalance = Number(outfW.balance);
    }

    const orgLedgerWallet = await this.walletService.getLedgerPoolWallet({
      organizationId,
    });
    organizationLedgerBalance = Number(orgLedgerWallet.balance);

    return successResponse({
      inflowBalance,
      outflowBalance,
      totalWallets,
      ledgerBalance: organizationLedgerBalance,
    });
  }

  @Get('list-for-org/:organizationId')
  @ApiOperation({
    summary: 'List wallets for organization with Pagination Enabled',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortField', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'filter', required: false, type: String })
  async listOrganizationWallets(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Query('sortField') sortField: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('filter') filter: string,
    @Param('organizationId') organizationId: string,
  ) {
    const resp = await this.walletService.listOrganizationWallets(
      { filter, page, limit, sortField, sortOrder },
      {
        organizationId: organizationId,
      },
    );

    return successResponse(resp);
  }

  @Get('/activities/by-organization/:organizationId')
  async getWalletActivitiesByOrganizationId(
    @Param('organizationId') organizationId: string,
    @Query() query: WalletActivityPaginationQueryDto,
  ) {
    const activities = await this.walletActivityService.listWalletActivities({
      organizationId,
      query,
    });

    return successResponse(activities);
  }

  @Get('/activities/report-summary/:organizationId')
  async getWalletActivityReportSummaryByOrganizationId(
    @Param('organizationId') organizationId: string,
    @Query('date') date?: string,
  ) {
    const activities = await this.walletActivityService.getReportSummary({
      organizationId,
      date,
    });

    return successResponse(activities);
  }

  @Get('/activities/list-summaries/:organizationId')
  async listWalletReportSummaryByOrganizationId(
    @Param('organizationId') organizationId: string,
    @Query() query: WalletReportSummaryPaginationQueryDto,
  ) {
    const activities = await this.walletActivityService.listReportSummaries({
      organizationId,
      query,
    });

    return successResponse(activities);
  }

  @Get('/activities/sync-balance/:organizationId')
  async syncOrganizationBalance(
    @Param('organizationId') organizationId: string,
  ) {
    this.walletService
      .syncWalletBalances({
        organizationId,
      })
      .then();

    return successResponse({
      message: 'Procesing',
    });
  }

  @Get('/account-statement/by-internal-account-id/:internalAccountId')
  async getWalletStatementsByAccountNumber(
    @Param('internalAccountId') internalAccountId: string,
    @Query() query: WalletActivityPaginationQueryDto,
  ): Promise<StandardResponseDto<ListAccountStatementDto>> {
    const activities =
      await this.walletActivityService.listWalletAccountStatements({
        internalAccountId,
        query,
      });

    return successResponse({
      statements: activities,
    });
  }

  @Get('/statement/by-internal-account-id/:internalAccountId')
  async exportWalletStatementsByAccountNumber(
    @Param('internalAccountId') internalAccountId: string,
    @Query() query: WalletActivityPaginationQueryDto,
    @Res() res: Response,
  ) {
    try {
      const activitiesBuff =
        await this.walletActivityService.exportStatementsForWallet({
          internalAccountId,
          query,
        });

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="output.xlxs"',
      );
      res.send(activitiesBuff);
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException(error.message);
    }
  }

  @Get('/pool-wallet/emit-balance/:poolWalletTag')
  async emitPoolWalletBalanceEvent(
    @Param('poolWalletTag') poolWalletTag: string,
  ) {
    await this.walletService.emitPoolWalletBalanceEvent({
      poolWalletTag,
    });
  }

  @Post('transaction/by-id/:transactionId')
  @ApiBody({
    type: UpdateWalletTransactionDto,
    description: 'Optional Transaction details to update',
  })
  @ApiOperation({
    summary: 'Update transaction by id (comment, category, and attachment)',
  })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(
    FileInterceptor('file', {
      preservePath: true,
      storage: diskStorage({ destination: './uploads' }),
    }),
  )
  async updateTransactionById(
    @Param('transactionId') txId: string, 
    @Body() body: UpdateWalletTransactionDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const resp = await this.walletTransactionService.updateTransaction({
      txId,
      comment: body.comment,
      category: body.category,
    }, file);

    return successResponse(resp);
  }
}
