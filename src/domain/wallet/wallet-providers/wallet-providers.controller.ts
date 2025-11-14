/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  RawBodyRequest,
  Headers,
  UseInterceptors,
  UseFilters,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  StandardResponseDto,
  successResponse,
} from '../../../core/http/responses/common.response';
import { PayedService } from './payed/payed.service';
import { ApiBearerAuth, ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as crypto from 'crypto';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from '../../../core/exceptions';
import { SentryInterceptor } from 'src/sentry.interceptor';
import { CreateVirtualAccountSyncResponse } from './payed/payed.types';
import {
  LinkPayedWalletPayload,
  ResolveAccountNamePayload,
  InitialExternalTransferPayload,
} from '../dto/provider.dto';
import { ReadycashFundsTransferResponse } from 'src/core/types/readycash.service.types';
import { WalletService } from '../wallet.service';
import { Request as ExpressRequest } from 'express';
import { GruppService } from './grupp/grupp.service';
import {
  AccountNameResolutionDto,
  AccountNameResolutionResponseDto,
  BlockStaticVirtualAccountDto,
  DestroyDynamicVirtualAccountDto,
  GenerateDynamicVirtualAccountDto,
  GenerateDynamicVirtualAccountResponseDto,
  GenerateStaticVirtualAccountDto,
  GenerateStaticVirtualAccountResponseDto,
} from './sterling/sterling.types';
import { SterlingService } from './sterling/sterling.service';
import { SpayService } from './sterling/spay.service';
import { VirtualAccountProfileApiKeyAuthGuard } from 'src/core/guards/virtual-account-auth.guard';
import {
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { WalletTransactionService } from '../wallet-transaction/wallet-transaction.service';
import { OneSandBoxService } from './sterling/onesanbox.service';
import { FcmbService } from './fcmb/fcmb.service';
import { PalmpayService } from './palmpay/palmpay.service';
import { GenerateTransactionSessionPayloadDto, GenerateTransactionSessionResponseDto } from '../dto/transaction-session.dto';
import { TransactionSessionService } from '../transaction-session.service';

@Controller('wallet-providers')
@ApiTags('wallet-providers')
@UseFilters(BaseAppExceptionsFilter)
@UseInterceptors(SentryInterceptor)
export class WalletProvidersController {
  constructor(
    private readonly payedService: PayedService,
    private readonly walletService: WalletService,
    private readonly gruppService: GruppService,
    private readonly sterlingService: SterlingService,
    private readonly spayService: SpayService,
    private readonly walletTxService: WalletTransactionService,
    private readonly sterlingOneBoxService: OneSandBoxService,
    private readonly fcmbService: FcmbService,
    private readonly palmpayService: PalmpayService,
    private readonly transactionSessionService: TransactionSessionService,
    @InjectQueue('payed-queue') private readonly payedQueue: Queue,
    @InjectQueue('sterling-queue') private readonly sterlingQueue: Queue,
    @InjectQueue('palmpay-queue') private readonly palmpayQueue: Queue,
  ) {}

  @Post('/payed/async/link')
  async linkPayedProviderAccountAsync(
    @Body() payload: LinkPayedWalletPayload,
  ): Promise<StandardResponseDto<any>> {
    const resp = await this.payedService.linkVirtualAccountAsync(payload);
    return successResponse(resp);
  }

  @Post('/payed/sync/link')
  async linkPayedProviderAccountSync(
    @Body() payload: LinkPayedWalletPayload,
  ): Promise<StandardResponseDto<any>> {
    const resp = await this.payedService.linkVirtualAccountSync(payload);
    return successResponse(resp);
  }

  @Get('/payed/account/:profileId')
  async getPayed(
    @Param('profileId') profileId: string,
  ): Promise<StandardResponseDto<any>> {
    const resp = await this.payedService.getVirtualAccountAsync(profileId);

    return successResponse(resp);
  }

  @Get('/payed/banks')
  async listBanks(): Promise<StandardResponseDto<any>> {
    // const resp = await this.payedService.listBanks();
    // return successResponse(resp);

    const resp = await this.gruppService.listBanks();

    const remap: any[] = [];
    for (const b of resp.data) {
      remap.push({
        id: 1,
        cbn: b.code,
        code: b.code,
        name: b.name,
        is_active: false,
        supports_readycash_ussd_funding: false,
      });
    }

    return successResponse(remap);
  }

  @Post('/payed/resolve/account-name')
  async resolveAccountName(
    @Body() accountNumber: ResolveAccountNamePayload,
  ): Promise<StandardResponseDto<any>> {
    try {
      // const respp = await this.payedService.resolveAccountName(accountNumber);
      // return successResponse(resp);

      const resp = await this.gruppService.validateAccountNumber(accountNumber);

      return successResponse({
        account_name: resp.accountName,
      });
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  @Post('/payed/external/transfer')
  async initiateExternalTransfer(
    @Body() payload: InitialExternalTransferPayload,
  ): Promise<StandardResponseDto<any>> {
    try {
      const resp = await this.payedService.initiateExternalBankTransfer(
        payload,
      );
      return successResponse(resp);
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  @Post('/payed/event/callback')
  async payedCallback(
    @Body() payloadd: any,
    @Req() req: RawBodyRequest<ExpressRequest>,
    @Headers('x-schoolable-hash') schoolableHash?: string,
    @Headers('x-schoolable-reference') superbaseReference?: string,
  ): Promise<StandardResponseDto<any>> {
    const raw = req.rawBody;

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const rawStr = raw.toString('utf-8');
    const payload = JSON.parse(rawStr);

    if (!superbaseReference) {
      throw new AppInputException('Missing supabase reference');
    } else {
      payload.data['supabaseReference'] = superbaseReference;
    }

    if (!schoolableHash) {
      throw new AppInputException('Missing payed hash header');
    }

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const secret = process.env.PAYED_PROVIDER_TOKEN ?? '';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(rawStr)
      .digest('hex');

    if (hash !== schoolableHash) {
      throw new AppInputException('Invald Payload!!!');
    }

    if (payload.event === 'transfer') {
      this.payedQueue.add('payed-outflow-tx', payload);
    } else if (
      payload.event === 'customer_inflow' ||
      payload.event === 'inflow'
    ) {
      this.payedQueue.add('payed-inflow-tx', payload);
    } else {
      this.payedQueue.add('payed-create-account-callback', payload);
    }

    return successResponse({
      status: 'processing',
    });
  }

  @Post('/payed/existing/accounts/link')
  async linkExistingAccount(
    @Body() payload: { virtualAccounts: CreateVirtualAccountSyncResponse[] },
  ): Promise<StandardResponseDto<any>> {
    const failedAccounts: CreateVirtualAccountSyncResponse[] = [];

    for (const vAccount of payload.virtualAccounts) {
      try {
        const migrated = await this.payedService.linkExistingWalletProvider(
          vAccount,
          '', // TODO: find the org ID
        );

        if (!migrated) {
          failedAccounts.push(vAccount);
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        failedAccounts.push(vAccount);
      }
    }

    return successResponse({
      failedAccounts,
    });
  }

  @Post('/sterling/callback/inflow')
  async sterlingInflowCallback(
    @Body() payloadd: any,
    @Req() req: RawBodyRequest<ExpressRequest>,
    @Headers('x-schoolable-reference') superbaseReference?: string,
  ): Promise<StandardResponseDto<any>> {
    const raw = req.rawBody;

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const rawStr = raw.toString('utf-8');
    const payload = JSON.parse(rawStr);

    if (!superbaseReference) {
      throw new AppInputException('Missing supabase reference');
    } else {
      payload.internalMetaData = {
        supabaseReference: superbaseReference,
      };
    }

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    // TODO: VERIFY API KEY HERE

    const job = await this.sterlingQueue.add('sterling-inflow-tx', payload);

    const resp = await job.finished();

    return resp;
  }

  @Post('/palmpay/callback')
  async palmpayCallback(
    @Body() payloadd: any,
    @Req() req: RawBodyRequest<ExpressRequest>,
    @Headers('x-schoolable-reference') superbaseReference?: string,
  ): Promise<StandardResponseDto<any>> {
    const raw = req.rawBody;

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const rawStr = raw.toString('utf-8');
    const payload = JSON.parse(rawStr);

    // TODO: verify callback signature here
    const isValid = this.palmpayService.verifyCallback({
      signature: payload.sign,
      data: rawStr,
    })

    if(!isValid) {
      throw new AppInputException('Invalid signature!!')
    }

    if (!superbaseReference) {
      throw new AppInputException('Missing supabase reference');
    } else {
      payload.internalMetaData = {
        supabaseReference: superbaseReference,
      };
    }

    if (!raw) {
      throw new AppInputException('Request Payload Empty!!!');
    }

    const job = await this.palmpayQueue.add('palmpay-outflow-tx', payload);

    const resp = await job.finished();

    return resp;
  }

  @ApiBody({
    type: AccountNameResolutionDto,
  })
  @ApiResponse({
    type: AccountNameResolutionResponseDto,
  })
  @Post('/sterling/account/name-resolution')
  async sterlingResolveAccountName(@Body() body: AccountNameResolutionDto) {
    const resp = await this.sterlingService.reslolveAccountName(body);
    console.log(body);

    return resp;

    // return {
    //   SessionID: 'Session',
    //   DestinationInstitutionCode: '0033',
    //   ChannelCode: '944',
    //   AccountNumber: '0303948543',
    //   AccountName: 'Name name',
    //   BankVerificationNumber: '0000000000',
    //   KYCLevel: '1',
    //   ResponseCode: '00',
    // };
  }

  @Post('proxy/readycash/api/provider/wallets/transactions/transfer')
  async fundsTransfer(
    @Body()
    body: {
      amount: number;
      fromAccountNumber: string;
      memo: string;
      toAccountNumber: string;
      transactionRef: string;
    },
  ): Promise<ReadycashFundsTransferResponse> {
    try {
      const resp = await this.walletService.walletToWalletTransfer({
        amount: body.amount,
        toAccountNumber: body.toAccountNumber,
        fromAccountNumber: body.fromAccountNumber,
        memo: body.memo,
      });

      return {
        bvn: '',
        code: resp.successful ? '0000' : '0051',
        desc: '',
        extra: '',
        pin: '',
        retRef: resp.txId,
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    } catch (e) {
      return {
        bvn: '',
        code: '0051',
        desc: e.message,
        extra: '',
        pin: '',
        retRef: '',
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    }
  }
  @Post('/sterling/spay/test')
  async testSpay() {
    // return this.sterlingOneBoxService.intrabankTransfer({
    //   amount: 10,
    //   toAccountNumber: '8680009299',
    //   // fromAccountNumber: '8681057015',
    //   fromAccountNumber: '0099619159',
    // });

    // return this.sterlingOneBoxService.nipsNameEnquiry({
    //   // accountNumber: '0051762787',
    //   accountNumber: '2191677485',
    //   // bankCode: '999998',
    //   bankCode: '057',
    // });

    // const resp = await this.sterlingOneBoxService.nipsFundsTransfer({
    //   toAccountNumber: '2191677485',
    //   bankCode: '057',
    //   amount: 80,
    //   accountName: 'Saturday Israel Duff',
    // });

    // const validateResp =
    //   await this.sterlingOneBoxService.nipsTransferValidation({
    //     SessionID: resp.sessionId,
    //   });

    // return {
    //   transferRes: resp,
    //   requery: validateResp,
    // };



    const validateResp =
      await this.sterlingOneBoxService.nipsTransferValidation({
        SessionID: '000002172684697633494404839565',
        AccountNumber: '2191677485'
      });

    return {
      requery: validateResp,
    };
  

    // return this.sterlingOneBoxService.getStatement({
    //   startDate: new Date().getTime(),
    //   endDate: new Date().getTime(),
    // });



    // FCMB
    // return this.fcmbService.generateVirtualAccount({
    //   accountName: 'Test account',
    // });


    // PALM PAY

    // return this.palmpayService.queryBank({
    //   bankCode: '100031',
    //   accountNumber: '895255265'
    // });

    // return this.palmpayService.initiateExternalBankTransfer({
    //   accountName: 'xuzheng',
    //   accountNumber: '8762697464',
    //   phoneNumber: '0591990607',
    //   amount: 500,
    //   bankCode: '000013',
    //   transactionRef: 'TRF-001',
    //   // memo: 'Transfer'
    // })

    // return this.palmpayService.queryPaymentStatus({
    //   palmpayOrderNumber: '41240908180329232228',
    //   transactionRef: 'TRF-001'
    // });
  }

  @ApiBody({
    type: GenerateDynamicVirtualAccountDto,
  })
  @ApiResponse({
    type: GenerateDynamicVirtualAccountResponseDto,
  })
  @Post('/sterling/virtual-account/dynamic/generate')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async generateDynamicVirtualAccount(
    @Body() body: GenerateDynamicVirtualAccountDto,
  ) {
    const resp = await this.sterlingService.generatePaymentRequest({
      virtualAccountProfileId: body.virtualAccountProfileId,
      appId: body.appId,
      amount: body.amount,
      type: 'dynamic',
      imediateSettlementAccountNumber: body.settlementAccount,
    });
    console.log(body);

    return resp;
  }

  @ApiBody({
    type: DestroyDynamicVirtualAccountDto,
  })
  @Post('/sterling/virtual-account/dynamic/destroy')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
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
    type: GenerateStaticVirtualAccountDto,
  })
  @ApiResponse({
    type: GenerateStaticVirtualAccountResponseDto,
  })
  @Post('/sterling/virtual-account/static/generate')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async generateStaticVirtualAccount(
    @Body() body: GenerateStaticVirtualAccountDto,
  ) {
    const resp = await this.sterlingService.generatePaymentRequest({
      virtualAccountProfileId: body.virtualAccountProfileId,
      appId: body.appId,
      imediateSettlementAccountNumber: body.settlementAccount,
      type: 'static',
    });
    console.log(body);

    return resp;
  }

  @ApiBody({
    type: BlockStaticVirtualAccountDto,
  })
  @Post('/sterling/virtual-account/static/block')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async blockStaticVirtualAccount(@Body() body: BlockStaticVirtualAccountDto) {
    await this.sterlingService.blockStaticVirtualAccount(body.accountNumber);
    console.log(body);

    return {
      message: 'virtual account blocked',
    };
  }

  @Get('/sterling/virtual-account/transactions/:virtualAccountProfileId')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async listVirtualAccountTransactions(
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

  @Get('/sterling/virtual-account/transaction/by-id/:walletTransactionId')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async getVirtualAccountTransactionById(
    @Param('walletTransactionId') walletTransactionId: string,
  ) {
    const resp = await this.walletTxService.getWalletTransactionById(
      walletTransactionId,
    );

    return resp;
  }

  @Get('/sterling/virtual-account/inflow/requery/:sessionRef')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
  async getVirtualAccountSessionInflow(
    @Param('sessionRef') sessionRef: string,
  ) {
    const resp = await this.sterlingService.requerySession({
      sessionId: sessionRef,
    });

    return resp;
  }

  @Get('/sterling/virtual-account/settlements/:virtualAccountProfileId')
  @ApiBearerAuth()
  @UseGuards(VirtualAccountProfileApiKeyAuthGuard)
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

  @Get('/virtual-account/transaction-by-settlement/:settlementId')
  @ApiBearerAuth()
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

  @ApiBody({
    type: GenerateTransactionSessionPayloadDto,
  })
  @ApiResponse({
    type: GenerateTransactionSessionResponseDto,
  })
  @Post('/transaction-session/generate')
  async generateTransactionSession(
    @Body() body: GenerateTransactionSessionPayloadDto,
  ) {
    const resp = await this.transactionSessionService.generateTransactionSession(
      body,
    );


    return {
      sessionId: resp.sessionId,
    };
  }


  @Get("/debug-sentry")
  getError() {
    console.log('Testing log...')
    throw new Error("My first Sentry error!");
  }
}
