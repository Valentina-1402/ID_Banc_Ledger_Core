import { Inject, Injectable, Logger, UseFilters } from '@nestjs/common';
import { READYCASH_API_CLIENT_DI_TOKEN } from '../../../core/constants';
import axios, { AxiosError } from 'axios';
import {
  AppException,
  BaseAppExceptionsFilter,
} from '../../../core/exceptions';
import { HttpClientService } from '../../../core/http/http-client.service';
import * as _ from 'lodash';
import {
  ReadycashActivateWalletResponse,
  ReadycashBankTransferResponse,
  ReadycashChargeWalletResponse,
  ReadycashChargeWalletStatusResponse,
  ReadycashCreateWalletResponse,
  ReadycashDeactivateAccountResponse,
  ReadycashDeactivateWalletResponse,
  ReadycashFundsTransferResponse,
  ReadycashFundWalletResponse,
  ReadycashFundWalletStatusResponse,
  ReadycashGetAccountNameResponse,
  ReadycashGetBalanceResponse,
  ReadycashLinkCardToWalletRequest,
  ReadycashLinkCardToWalletResponse,
  ReadycashListBanksResponse,
  ReadycashTransactionStatusCheckResponse,
  ReadycashWalletTransactionHistoryResponse,
} from '../../../core/types/readycash.service.types';
import { ReadycashInternalService } from './readycash-mirror.service';
import { IWalletProvider } from 'src/core/types/models/wallet.representation';
import { V2_BANK_MAP } from './bank-list';

@Injectable()
@UseFilters(BaseAppExceptionsFilter)
export class ReadycashService {
  private readonly logger = new Logger();

  constructor(
    @Inject(READYCASH_API_CLIENT_DI_TOKEN)
    private readonly apiClient: HttpClientService,
    // @Inject(READYCASH_ADMIN_API_CLIENT_DI_TOKEN)
    // private readonly apiAdminClient: HttpClientService,
    private readonly readycashInternalService: ReadycashInternalService,
  ) {}

  async getBalance(params: {
    accountNumber: string;
  }): Promise<ReadycashGetBalanceResponse> {
    // let result: ReadycashGetBalanceResponse;
    // try {
    //   const res = await this.apiClient.get<ReadycashGetBalanceResponse>(
    //     `api/provider/wallets/${params.accountNumber}/balance`,
    //   );

    //   this.logger.debug(res.data);

    //   result = res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    const result = await this.readycashInternalService.checkBalance(
      params.accountNumber,
    );

    return result;
  }

  async createBaseWallet(params: {
    alias: string;
    currencyCode: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
  }): Promise<ReadycashCreateWalletResponse> {
    // try {
    //   const res = await this.apiClient.post<
    //     ReadycashCreateWalletResponse,
    //     ReadycashCreateWalletRequest
    //   >('api/provider/wallets/create', {
    //     account: {
    //       alias: params.alias,
    //       // currencyCode: this.nativeToReadycashCurrencyCode(params.currencyCode),
    //       currencyCode: params.currencyCode,
    //     },
    //     firstName: params.firstName,
    //     lastName: params.lastName,
    //     phone: params.phoneNumber,
    //   });

    //   this.logger.debug(res.data);

    //   return res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    console.log(params);
    // throw new NotImplementedException();

    const resp = await this.readycashInternalService.createWallet({
      account: {
        alias: params.alias,
        currencyCode: params.currencyCode,
      },
      firstName: params.firstName,
      lastName: params.lastName,
      phone: params.phoneNumber,
    });

    return resp;
  }

  async createSubWallet(params: {
    alias: string;
    currencyCode: string;
    phoneNumber: string;
  }): Promise<ReadycashCreateWalletResponse> {
    // try {
    //   const res = await this.apiClient.post<
    //     ReadycashCreateSubWalletResponse,
    //     ReadycashCreateSubwalletRequest
    //   >(`api/provider/wallets/${params.phoneNumber}/accounts/add`, {
    //     alias: params.alias,
    //     // currencyCode: this.nativeToReadycashCurrencyCode(params.currencyCode),
    //     currencyCode: params.currencyCode,
    //   });

    //   this.logger.debug(res.data);

    //   return res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    console.log(params);

    // throw new NotImplementedException();

    const resp = await this.readycashInternalService.createSubWallet({
      alias: params.alias,
      currencyCode: params.currencyCode,
      phoneNumber: params.phoneNumber,
    });

    return resp;
  }

  async chargeWallet(params: {
    accountNumber: string;
    amount: number;
    memo: string;
    reference: string;
  }): Promise<ReadycashChargeWalletResponse> {
    try {
      // const res = await this.apiClient.post<
      //   ReadycashChargeWalletResponse,
      //   ReadycashChargeWalletRequest
      // >('api/provider/wallets/transactions/charge', {
      //   amount: params.amount,
      //   fromAccountNumber: params.accountNumber,
      //   memo: params.memo,
      //   transactionRef: params.reference,
      // });

      const resp =
        await this.readycashInternalService.readycashChargeWalletMirror(params);
      this.logger.debug(JSON.stringify(resp));

      return resp;
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async fundWallet(params: {
    accountNumber: string;
    amount: number;
    memo: string;
    reference: string;
  }): Promise<ReadycashFundWalletResponse> {
    try {
      // const res = await this.apiClient.post<
      //   ReadycashFundWalletResponse,
      //   ReadycashFundWalletRequest
      // >('api/provider/wallets/transactions/fund', {
      //   amount: params.amount,
      //   memo: params.memo,
      //   toAccountNumber: params.accountNumber,
      //   transactionRef: params.reference,
      // });
      const res = await this.readycashInternalService.readycashFundWalletMirror(
        params,
      );

      this.logger.debug(JSON.stringify(res));

      return res;
    } catch (e) {
      this.logger.error(e);
      throw new AppException(<Error>e);
    }
  }

  async getExternalAccountName(params: {
    accountNumber: string;
    bankCode: string;
  }): Promise<ReadycashGetAccountNameResponse> {
    try {
      // const res = await this.apiClient.post<
      //   ReadycashGetAccountNameResponse,
      //   ReadycashGetAccountNameRequest
      // >('rc/rest/agent/transact/nameenquiry', {
      //   accountNumber: params.accountNumber,
      //   bankCode: params.bankCode,
      // });

      const res = await this.readycashInternalService.getExternalAccountName(
        params,
      );

      this.logger.debug(JSON.stringify(res));

      // if (res.data.code !== '00') {
      //   throw new AppException(res.data.desc);
      // }

      // return res.data;

      return {
        bvn: '',
        code: '00',
        desc: res.account_name,
        extra: '',
        pin: '',
        retRef: '',
        stan: '',
        transdatetime: 0,
        voucher: '',
      };
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async getChargeWalletStatus(params: {
    accountNumber: string;
    localReference: string;
  }): Promise<ReadycashChargeWalletStatusResponse> {
    try {
      const res = await this.apiClient.get<ReadycashChargeWalletStatusResponse>(
        `api/provider/wallets/transactions/charge/${params.accountNumber}/${params.localReference}/status`,
      );

      this.logger.debug(res.data);

      if (_.isArray(res.data)) return res.data;

      return [res.data];
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async getFundWalletStatus(params: {
    accountNumber: string;
    localReference: string;
  }): Promise<ReadycashFundWalletStatusResponse> {
    try {
      const res = await this.apiClient.get<ReadycashFundWalletStatusResponse>(
        `api/provider/wallets/transactions/fund/${params.accountNumber}/${params.localReference}/status`,
      );

      this.logger.debug(res.data);

      if (_.isArray(res.data)) return res.data;

      return [res.data];
    } catch (e) {
      this.logger.error(e);
      throw new AppException(<Error>e);
    }
  }

  async activateWallet(params: {
    accountNumber: string;
    otp: string;
  }): Promise<ReadycashActivateWalletResponse> {
    // try {
    //   const res = await this.apiClient.post<
    //     ReadycashActivateWalletResponse,
    //     ReadycashActivateWalletRequest
    //   >('api/provider/wallets/activate', {
    //     accountNumber: params.accountNumber,
    //     otp: params.otp,
    //   });

    //   this.logger.debug(res.data);

    //   return res.data;
    // } catch (e) {
    //   if (axios.isAxiosError(e)) {
    //     const axiosErr = <AxiosError<Record<string, string>>>e;

    //     if (axiosErr.response?.data.message === 'OTP invalid or expired') {
    //       throw new AppInputException('Invalid or expired OTP!');
    //     }
    //   }

    //   throw new AppException(<Error>e);
    // }

    return {
      accountNumber: params.accountNumber,
      activatedOn: new Date().getTime(),
      active: true,
      alias: 'alias',
      authToken: 40,
      createdOn: new Date().getTime(),
      currency: '',
      owner: {
        productName: 'product',
      },
    };
  }

  async getWalletTransactionHistory(params: {
    accountNumber: string;
    pageNumber: number;
    pageSize: number;
  }): Promise<ReadycashWalletTransactionHistoryResponse> {
    // try {
    //   const res =
    //     await this.apiClient.get<ReadycashWalletTransactionHistoryResponse>(
    //       `api/provider/wallets/${params.accountNumber}/statement?wrap=true&page=${params.pageNumber}&pageSize=${params.pageSize}`,
    //     );

    //   this.logger.debug(res.data);

    //   return res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    return await this.readycashInternalService.listLedgerTransactionByAccount(
      params,
    );
  }

  async listBanks(): Promise<ReadycashListBanksResponse> {
    try {
      const res = await this.apiClient.get<ReadycashListBanksResponse>(
        'rc/rest/common/institutions/',
        {
          baseURL: 'https://www.readycash.com.ng:6443',
        },
      );

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async linkCardToWallet(params: {
    hash: string;
    panTrail: string;
    requestReference: string;
    walletAccountNumber: string;
  }): Promise<ReadycashLinkCardToWalletResponse> {
    try {
      const res = await this.apiClient.post<
        ReadycashLinkCardToWalletResponse,
        ReadycashLinkCardToWalletRequest
      >(`api/provider/wallets/${params.walletAccountNumber}/linkcard`, {
        hash: params.hash,
        lastFour: params.panTrail,
        requestReference: params.requestReference,
      });

      if (res.data.code !== '0000') {
        throw new AppException(res.data.desc);
      }

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const axiosErr = <AxiosError<Record<string, string>>>e;

        if (axiosErr.response?.data.message === 'invalid.card') {
          throw new AppException('Invalid card!');
        }
      }

      throw e;
    }
  }

  async walletToBankTransfer(params: {
    amount: number;
    bankCode: string;
    memo: string;
    outflowWalletAccountNumber: string;
    toBankAccountName: string;
    toBankAccountNumber: string;
    reference: string;
    bankName: string;
  }): Promise<ReadycashBankTransferResponse> {
    // let readycashResp: ReadycashBankTransferResponse;

    // try {
    //   const res = await this.apiClient.post<
    //     ReadycashBankTransferResponse,
    //     ReadycashBankTransferRequest
    //   >('/api/provider/wallets/transactions/banktransfer', {
    //     amount: params.amount,
    //     destinationBankCode: params.bankCode,
    //     fromAccountNumber: params.outflowWalletAccountNumber,
    //     memo: params.memo,
    //     toAccountName: params.toBankAccountName,
    //     toAccountNumber: params.toBankAccountNumber,
    //   });

    //   this.logger.debug(res.data);

    //   // return res.data;
    //   readycashResp = res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    const bankCode = V2_BANK_MAP[params.bankCode]?.code ?? params.bankCode;

    try {
      const readycashInternalResp =
        await this.readycashInternalService.externalBankTransfer({
          amount: params.amount,
          bankName: params.bankName,
          destinationBankCode: bankCode,
          fromAccountNumber: params.outflowWalletAccountNumber,
          memo: params.memo,
          toAccountName: params.toBankAccountName,
          toAccountNumber: params.toBankAccountNumber,
          reference: params.reference,
        });

      console.log(readycashInternalResp);
      return readycashInternalResp;
    } catch (e) {
      this.logger.error(e);
      throw e;
    }

    // return readycashResp;
  }

  async fundsTransfer(params: {
    amount: number;
    fromAccountNumber: string;
    memo: string;
    toAccountNumber: string;
    transactionRef: string;
  }): Promise<ReadycashFundsTransferResponse> {
    let readycashResp: ReadycashFundsTransferResponse;

    // try {
    //   const res = await this.apiClient.post<
    //     ReadycashFundsTransferResponse,
    //     ReadycashFundsTransferRequest
    //   >('/api/provider/wallets/transactions/transfer', {
    //     amount: params.amount,
    //     fromAccountNumber: params.fromAccountNumber,
    //     memo: params.memo,
    //     toAccountNumber: params.toAccountNumber,
    //     transactionRef: params.transactionRef,
    //   });

    //   this.logger.debug(res.data);

    //   // return res.data;
    //   readycashResp = res.data;
    // } catch (e) {
    //   throw new AppException(<Error>e);
    // }

    try {
      readycashResp =
        await this.readycashInternalService.walletToWalletTransfer({
          amount: params.amount,
          fromAccountNumber: params.fromAccountNumber,
          memo: params.memo,
          toAccountNumber: params.toAccountNumber,
          transactionRef: params.transactionRef,
        });

      return readycashResp;
    } catch (e) {
      this.logger.error(e);
      throw e;
    }

    // return readycashResp;
  }

  async transactionStatusCheck(params: {
    fromAccount: string;
    reference: string;
    toAccount: string;
  }): Promise<ReadycashTransactionStatusCheckResponse> {
    try {
      const res =
        await this.apiClient.post<ReadycashTransactionStatusCheckResponse>(
          `/wallets/transactions/wallet_transfer/${params.fromAccount}/${params.toAccount}/${params.reference}/status`,
        );

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async deactivateWallet(params: {
    accountNumber: string;
  }): Promise<ReadycashDeactivateAccountResponse> {
    try {
      const res = await this.apiClient.post<
        ReadycashDeactivateAccountResponse,
        ReadycashDeactivateWalletResponse
      >('/api/provider/wallets/deactivate', {
        accountNumber: params.accountNumber,
      });

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async getVirtualAccounts(params: {
    accountNumber: string;
  }): Promise<IWalletProvider[]> {
    const vAcctounts = await this.readycashInternalService.getVirtualAccounts(
      params,
    );
    return vAcctounts;
  }

  // async adminCheckBaseWalletBalance(): Promise<ReadycashGetBaseBalanceResponse> {
  //   try {
  //     const res = await this.apiAdminClient.get('/rc/rest/agent/balance');
  //     // this.logger.debug(res.data);
  //     const data = JSON.parse(<string>res.data);

  //     return <ReadycashGetBaseBalanceResponse>data;
  //   } catch (e) {
  //     throw new AppException(<Error>e);
  //   }
  // }

  // async adminGetBaseWalletStatements(params: {
  //   endDate: number;
  //   pageNumber?: number;
  //   pageSize?: number;
  //   startDate: number;
  // }): Promise<ReadycashWalletTransactionHistoryResponse> {
  //   try {
  //     const res = await this.apiAdminClient.get(
  //       `/rc/rest/agent/tranlist?start_date=${params.startDate}&end_date=${
  //         params.endDate
  //       }&page=${params.pageNumber ?? 1}&pageSize=${params.pageSize ?? 50}`,
  //     );

  //     // this.logger.debug(res.data);

  //     return {
  //       data: JSON.parse(<string>res.data),
  //       page: params.pageNumber ?? 1,
  //       success: true,
  //       total: 0,
  //     };
  //   } catch (e) {
  //     throw new AppException(<Error>e);
  //   }
  // }

  isPendingTxResponse(code: string): boolean {
    return (
      ['0099'].includes(code) ||
      ['0009'].includes(code) ||
      ['9999'].includes(code)
    );
  }

  isSuccessfulTxResponse(code: string): boolean {
    return ['0000'].includes(code);
  }

  isSuccessfulOrPendingTxResponseCode(code: string): boolean {
    return this.isPendingTxResponse(code) || this.isSuccessfulTxResponse(code);
  }

  private nativeToReadycashCurrencyCode(code: string): string {
    switch (code) {
      case 'NGN':
        return '566';
      default:
        throw new AppException(`Unsupported currency: ${code}`);
    }
  }
}
