import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Response,
  UseGuards,
} from '@nestjs/common';
import { ReadycashInternalService } from '../readycash/readycash-mirror.service';
import { ReadycashService } from '../readycash/readycash.service';
import { JwtApiKeyAuthGuard } from '../../auth/guards/jwt-api-guard';
import {
  ReadycashActivateWalletResponse,
  ReadycashBankTransferRequest,
  ReadycashBankTransferResponse,
  ReadycashChargeWalletResponse,
  ReadycashChargeWalletStatusResponse,
  ReadycashCreateSubwalletRequest,
  ReadycashCreateWalletRequest,
  ReadycashCreateWalletResponse,
  ReadycashDeactivateAccountResponse,
  ReadycashFundWalletResponse,
  ReadycashFundWalletStatusResponse,
  ReadycashFundsTransferRequest,
  ReadycashFundsTransferResponse,
  ReadycashGetAccountNameResponse,
  ReadycashGetBalanceResponse,
  ReadycashGetBaseBalanceResponse,
  ReadycashGetVirtualAccountResponse,
  ReadycashInflowWalletRequest,
  ReadycashInflowWalletResponse,
  ReadycashLinkCardToWalletResponse,
  ReadycashListBanksResponse,
  ReadycashTransactionStatusCheckResponse,
  ReadycashWalletTransactionHistoryResponse,
} from '../../../core/types/readycash.service.types';
import { ApiTags } from '@nestjs/swagger';
import { Response as Res } from 'express';

@Controller('wallet-implementations')
@ApiTags('wallet-implementations')
export class WalletImplementationsController {
  constructor(
    private readonly readycashServiceInternal: ReadycashInternalService,
    private readonly readycashService: ReadycashService,
  ) {}

  @Post('readycash/wallets/create')
  @UseGuards(JwtApiKeyAuthGuard)
  async createWallet(
    @Body() body: ReadycashCreateWalletRequest,
  ): Promise<ReadycashCreateWalletResponse> {
    return this.readycashServiceInternal.createWallet(body);
  }

  @Post('readycash/wallets/:phoneNumber/add')
  @UseGuards(JwtApiKeyAuthGuard)
  async createSubWallet(
    @Body() body: ReadycashCreateSubwalletRequest,
    @Param('phoneNumber') phoneNumber: string,
  ): Promise<ReadycashCreateWalletResponse> {
    return this.readycashServiceInternal.createSubWallet({
      phoneNumber,
      alias: body.alias,
      currencyCode: body.currencyCode,
    });
  }

  @Get('readycash/wallets/:accountNumber/balance')
  @UseGuards(JwtApiKeyAuthGuard)
  async getBalance(
    @Param('accountNumber') nubanAccountNumber: string,
  ): Promise<ReadycashGetBalanceResponse> {
    return this.readycashServiceInternal.checkBalance(nubanAccountNumber);
  }

  @Post('readycash/wallets/transactions/transfer')
  @UseGuards(JwtApiKeyAuthGuard)
  async walletToWalletTransfer(
    @Body() body: ReadycashFundsTransferRequest,
  ): Promise<ReadycashFundsTransferResponse> {
    return this.readycashServiceInternal.walletToWalletTransfer(body);
  }

  @Post('readycash/wallets/transactions/inflow')
  @UseGuards(JwtApiKeyAuthGuard)
  async fundWallet(
    @Body() body: ReadycashInflowWalletRequest,
  ): Promise<ReadycashInflowWalletResponse> {
    return this.readycashServiceInternal.fundWallet(body);
  }

  @Post('readycash/wallets/transactions/banktransfer')
  @UseGuards(JwtApiKeyAuthGuard)
  async walletToBankTransfer(
    @Body() body: ReadycashBankTransferRequest,
  ): Promise<ReadycashBankTransferResponse> {
    return this.readycashServiceInternal.externalBankTransfer(body);
  }

  @Get('proxy/readycash/api/provider/wallets/:accountNumber/balance')
  async getBalanceProxy(
    @Param('accountNumber') nubanAccountNumber: string,
  ): Promise<ReadycashGetBalanceResponse> {
    return this.readycashService.getBalance({
      accountNumber: nubanAccountNumber,
    });
  }

  @Get('proxy/readycash/api/provider/wallets/:accountNumber/ledger-balance')
  async getBalanceLedger(
    @Param('accountNumber') nubanAccountNumber: string,
  ): Promise<ReadycashGetBalanceResponse> {
    return this.readycashServiceInternal.checkBalance(nubanAccountNumber);
  }

  @Post('proxy/readycash/api/provider/wallets/create')
  async createBaseWalletProxy(
    @Body()
    body: // body: {
    //   alias: string;
    //   currencyCode: string;
    //   firstName: string;
    //   lastName: string;
    //   phoneNumber: string;
    // },

    {
      account: {
        alias: string;
        currencyCode: string;
      };
      firstName: string;
      lastName: string;
      phone: string;
    },
  ): Promise<ReadycashCreateWalletResponse> {
    return this.readycashService.createBaseWallet({
      alias: body.account.alias,
      currencyCode: body.account.currencyCode,
      firstName: body.firstName,
      lastName: body.lastName,
      phoneNumber: body.phone,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/:phoneNumber/accounts/add')
  async createSubWalletProxy(
    @Body()
    body: {
      alias: string;
      currencyCode: string;
    },
    @Param('phoneNumber') phoneNumber: string,
  ): Promise<ReadycashCreateWalletResponse> {
    return this.readycashService.createSubWallet({
      ...body,
      phoneNumber,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/transactions/charge')
  async chargeWalletProxy(
    @Body()
    body: {
      amount: number;
      fromAccountNumber: string;
      memo: string;
      transactionRef: string;
    },
  ): Promise<ReadycashChargeWalletResponse> {
    return this.readycashService.chargeWallet({
      accountNumber: body.fromAccountNumber,
      amount: body.amount,
      memo: body.memo,
      reference: body.transactionRef,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/transactions/fund')
  async fundWalletProxy(
    @Body()
    body: {
      toAccountNumber: string;
      amount: number;
      memo: string;
      transactionRef: string;
    },
  ): Promise<ReadycashFundWalletResponse> {
    return this.readycashService.fundWallet({
      accountNumber: body.toAccountNumber,
      reference: body.transactionRef,
      memo: body.memo,
      amount: body.amount,
    });
  }

  @Post('proxy/readycash/rc/rest/agent/transact/nameenquiry')
  async getExternalAccountNameProxy(
    @Body()
    body: {
      accountNumber: string;
      bankCode: string;
    },
  ): Promise<ReadycashGetAccountNameResponse> {
    const r = await this.readycashService.getExternalAccountName(body);

    console.log('AAccount Name', r);

    return r;
  }

  @Get(
    'proxy/readycash/api/provider/wallets/transactions/charge/:accountNumber/:localReference/status',
  )
  async getChargeWalletStatusProxy(
    @Param('accountNumber') accountNumber: string,
    @Param('localReference') localReference: string,
  ): Promise<ReadycashChargeWalletStatusResponse> {
    return this.readycashService.getChargeWalletStatus({
      accountNumber,
      localReference,
    });
  }

  @Get(
    'proxy/readycash/api/provider/wallets/transactions/fund/:accountNumber/:localReference/status',
  )
  async getFundWalletStatusProxy(
    @Param('accountNumber') accountNumber: string,
    @Param('localReference') localReference: string,
  ): Promise<ReadycashFundWalletStatusResponse> {
    return this.readycashService.getFundWalletStatus({
      accountNumber,
      localReference,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/activate')
  async activateWalletProxy(
    @Body()
    body: {
      accountNumber: string;
      otp: string;
    },
  ): Promise<ReadycashActivateWalletResponse> {
    return this.readycashService.activateWallet(body);
  }

  @Get('proxy/readycash/api/provider/wallets/:accountNumber/statement')
  async getWalletTransactionHistory(
    @Param('accountNumber') accountNumber: string,
    @Query('pageNumber') pageNumber?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<ReadycashWalletTransactionHistoryResponse> {
    return this.readycashService.getWalletTransactionHistory({
      accountNumber,
      pageNumber: pageNumber ? Number(pageNumber) : 1,
      pageSize: pageSize ? Number(pageSize) : 50,
    });
  }

  @Get('proxy/readycash/rc/rest/common/institutions')
  async listBanks(): Promise<ReadycashListBanksResponse> {
    return this.readycashService.listBanks();
  }

  @Post('proxy/readycash/api/provider/wallets/:walletAccountNumber/linkcard')
  async linkCardToWalletProxy(
    @Body()
    body: {
      hash: string;
      lastFour: string;
      requestReference: string;
    },
    @Param('walletAccountNumber') accountNumber: string,
  ): Promise<ReadycashLinkCardToWalletResponse> {
    return this.readycashService.linkCardToWallet({
      hash: body.hash,
      panTrail: body.lastFour,
      requestReference: body.requestReference,
      walletAccountNumber: accountNumber,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/transactions/banktransfer')
  async walletToBankTransferProxy(
    @Body()
    body: // body: {
    //   amount: number;
    //   bankCode: string;
    //   memo: string;
    //   outflowWalletAccountNumber: string;
    //   toBankAccountName: string;
    //   toBankAccountNumber: string;
    // },

    {
      amount: number;
      destinationBankCode: string;
      fromAccountNumber: string;
      memo: string;
      toAccountName: string;
      toAccountNumber: string;
      transactionRef: string;
      destinationBankName: string;
    },
  ): Promise<ReadycashBankTransferResponse> {
    return this.readycashService.walletToBankTransfer({
      amount: body.amount,
      bankCode: body.destinationBankCode,
      memo: body.memo,
      outflowWalletAccountNumber: body.fromAccountNumber,
      toBankAccountName: body.toAccountName,
      toBankAccountNumber: body.toAccountNumber,
      reference: body.transactionRef,
      bankName: body.destinationBankName,
    });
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
    return this.readycashService.fundsTransfer(body);
  }

  @Post(
    'proxy/readycash/wallets/transactions/wallet_transfer/:fromAccount/:toAccount/:reference/status',
  )
  async transactionStatusCheck(
    @Param('fromAccount') fromAccount: string,
    @Param('toAccount') toAccount: string,
    @Param('reference') reference: string,
  ): Promise<ReadycashTransactionStatusCheckResponse> {
    return this.readycashService.transactionStatusCheck({
      toAccount,
      fromAccount,
      reference,
    });
  }

  @Post('proxy/readycash/api/provider/wallets/deactivate')
  async deactivateWallet(
    @Body()
    body: {
      accountNumber: string;
    },
  ): Promise<ReadycashDeactivateAccountResponse> {
    return this.readycashService.deactivateWallet(body);
  }

  // @Get('proxy/readycash/rc/rest/agent/balance')
  // async adminCheckBaseWalletBalance(): Promise<ReadycashGetBaseBalanceResponse> {
  //   return this.readycashService.adminCheckBaseWalletBalance();
  // }

  // @Get('proxy/readycash/rc/rest/agent/tranlist')
  // async adminGetBaseWalletStatements(
  //   @Query('pageNumber') pageNumber?: string,
  //   @Query('pageSize') pageSize?: string,
  //   @Query('startDate') startDate?: string,
  //   @Query('endDate') endDate?: string,
  // ): Promise<ReadycashWalletTransactionHistoryResponse> {
  //   return this.readycashService.adminGetBaseWalletStatements({
  //     endDate: endDate ? Number(endDate) : new Date().getTime(),
  //     pageNumber: pageNumber ? Number(pageNumber) : 1,
  //     pageSize: pageSize ? Number(pageSize) : 50,
  //     startDate: startDate ? Number(startDate) : new Date().getTime(),
  //   });
  // }

  @Post('proxy/readycash/rc/rest/agent/login')
  async readycashLogin(@Response() res: Res, @Body() body: any): Promise<void> {
    console.log('Logging in', body);
    res.set({ authorization: 'Bearer schoolableBearer' });
    res.send();
  }

  @Get('proxy/readycash/api/provider/wallets/virtual-account/:accountNumber')
  async getVirtualAccounts(
    @Param('accountNumber') accountNumber: string,
  ): Promise<ReadycashGetVirtualAccountResponse> {
    const resp = await this.readycashService.getVirtualAccounts({
      accountNumber,
    });

    return {
      virtualAccounts: resp,
    };
  }
}
