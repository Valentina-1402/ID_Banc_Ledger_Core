/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletProviderLinksRepository } from 'src/core/database/repositories/wallet-provider-links.repo';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletService } from '../../wallet.service';
import axios, { AxiosResponse } from 'axios';
import {
  GetTokenResponse,
  GetTokenResponseData,
  IntrabankNameEnquiryRequest,
  IntrabankNameEnquiryResponse,
  IntrabankNameEnquiryResponseData,
  IntrabankSingleCallDebitRequest,
  IntrabankSingleCallDebitResponse,
  IntrabankSingleCallDebitResponseData,
  IntrabankTransactionRequeryRequest,
  IntrabankTransactionRequeryResponse,
  IntrabankTransactionRequeryResponseData,
  ListSterlingStatementRequest,
  ListSterlingStatementResponse,
  ListSterlingStatementResponseData,
  NipsNameEnquiryRequest,
  NipsNameEnquiryResponse,
  NipsNameEnquiryResponseData,
  NipsTransferRequest,
  NipsTransferResponse,
  //   NipsTransferValidationRequest,
  NipsTransferValidationRequest2,
  //   NipsTransferValidationResponse,
  NipsTransferValidationResponse2,
  //   NipsTransferValidationResponseData,
  NipsTransferValidationResponseData2,
  SignInRequest,
  SignInResponse,
  SignInResponseData,
} from './onesandbox.types';
import { DateStamp } from 'src/core/utils/date';
import { decryptAES, encryptAES } from './encryption';
import { getBankByOldBankCode } from '../bank-list';
import { StringUtil } from 'src/core/utils/string-util';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class OneSandBoxService {
  private readonly baseUrl: string;
  private sharedKey: string;
  private sharedVector: string;
  private appID: number;
  //   private trippleDesAlgo: TripleDes;
  private authData: SignInResponseData | undefined;
  private nipsAuthData: GetTokenResponseData | undefined;
  private authTime = 0;
  private nipsAuthTime = 0;
  private debitAccountNumber = '';

  constructor(
    @Inject(APP_REPOSITORIES.WALLET_PROVIDER_LINKS)
    private readonly walletProviderRepo: WalletProviderLinksRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
  ) {
    this.baseUrl = process.env.ONE_SAND_BOX_URL as string;
    this.appID = Number(process.env.ONE_SAND_BOX_APP_ID ?? '0');
    this.sharedKey = process.env.ONE_SAND_BOX_SHARED_KEY as string;
    this.sharedVector = process.env.ONE_SAND_BOX_SHARED_VECTOR as string;
    this.debitAccountNumber = process.env
      .ONE_SAND_BOX_DEBIT_ACCOUNT_NUMBER as string;
  }

  async intrabankNameEnquiry(
    params: IntrabankNameEnquiryRequest,
  ): Promise<IntrabankNameEnquiryResponseData> {
    const resp = await this.httpRequestEncrypted<
      IntrabankNameEnquiryRequest,
      IntrabankNameEnquiryResponse
    >('/sterlingnameenquiry/api/v1/nameenquiry/nameenquiry', {
      data: params,
    });

    // return resp.content;
    if (resp.successResponse) {
      return resp.successResponse.content;
    } else {
      console.log(resp.errorResponse, resp.httpStatusCode);
      throw new Error('Unable to make request');
    }
  }

  async intrabankTransfer(params: {
    toAccountNumber: string;
    fromAccountNumber?: string;
    narration?: string;
    amount: number;
  }): Promise<IntrabankSingleCallDebitResponseData> {
    const debitAccountNumber =
      params.fromAccountNumber ?? this.debitAccountNumber ?? '';
    const payload: IntrabankSingleCallDebitRequest = {
      principalDebitAccount: debitAccountNumber, // '0076894759',
      principalCreditAccount: params.toAccountNumber,
      //   principalCreditAccount: 'NGN1250100062001',
      principalAmount: params.amount,
      feeAmount: 0,
      vatDebitAccount: '',
      vatCreditAccount: '',
      vatAmount: 0,
      debitCurrency: 'NGN',
      creditCurrency: 'NGN',
      transactionDebitType: 2,
      channelID: this.appID,
      transactionNarration: params.narration ?? 'IDB transfer',
      transactionReference: `TX-REF-${StringUtil.generateRandomDigits(15)}`,
      transactionFeeCode: 910,
      ftCommissionTypes: '',
      branchCode: 'NG0020006',
    };
    const targetToken = await this.getToken('sterling');
    const resp = await this.httpRequestEncrypted<
      IntrabankSingleCallDebitRequest,
      IntrabankSingleCallDebitResponse
    >('/gateway/fundtransfer/api/v1/fundstransfer/singlecalldebit', {
      data: payload,
      targetBearer: targetToken.bearerToken ?? '',
    });

    // return resp.content;
    if (resp.successResponse) {
      console.log('Sterling Transfer Resp:', resp.successResponse);
      return resp.successResponse.content;
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'Intrabank Transfer Error:',
      );
      throw new Error('Unable to make request');
    }
  }

  async intrabankTransferRequery(
    params: IntrabankTransactionRequeryRequest,
  ): Promise<IntrabankTransactionRequeryResponseData> {
    const targetToken = await this.getToken('sterling');
    const resp = await this.httpRequestEncrypted<
      IntrabankTransactionRequeryRequest,
      IntrabankTransactionRequeryResponse
    >('/gateway/fundtransfer/api/v1/fundstransfer/requerytransaction', {
      data: params,
      targetBearer: targetToken.bearerToken ?? '',
    });

    // return resp.content;
    if (resp.successResponse) {
      return resp.successResponse.content;
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'Intrabank Requery Error:',
      );
      throw new Error('Unable to make request');
    }
  }

  async nipsNameEnquiry(params: {
    accountNumber: string;
    bankCode: string;
  }): Promise<NipsNameEnquiryResponseData> {
    const bankCode = getBankByOldBankCode(params.bankCode);

    const payload: NipsNameEnquiryRequest = {
      sessionID: this.generateSessionId(),
      destinationInstitutionCode: bankCode,
      channelCode: 2,
      accountNumber: params.accountNumber,
    };

    const targetToken = await this.getToken();
    const resp = await this.httpRequestEncrypted<
      NipsNameEnquiryRequest,
      NipsNameEnquiryResponse
    >(
      '/gateway/nipoutwardtransaction/api/v1/nipoutwardtransaction/nameenquiry',
      {
        data: payload,
        targetBearer: targetToken.bearerToken ?? '',
      },
    );

    // return resp.content;
    if (resp.successResponse) {
      console.log('NIPS Name Enquiry Resp:', resp.successResponse);
      return resp.successResponse.content;
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'NIPS Name Enquiry Error:',
      );

      throw new Error('Unable to make request');
    }
  }

  async nipsTransferValidation(
    params: NipsTransferValidationRequest2,
  ): Promise<NipsTransferValidationResponseData2[]> {
    const targetToken = await this.getToken();
    const resp = await this.httpRequestEncrypted<
      NipsTransferValidationRequest2,
      NipsTransferValidationResponse2
    >(
      '/gateway/transactionrequeryservice/niptransactionrequery/api/v1.0/nip/fetchtransactionstatus',
      {
        data: {
          ...params,
          AccountNumber: this.debitAccountNumber,
        },
        targetBearer: targetToken.bearerToken ?? '',
      },
    );

    // '/gateway/nipoutwardtransaction/api/1/nipoutwardtransaction/transactionvalidation'

    // '/gateway/transactionrequeryservice/niptransactionrequery/api/v1.0/NIP/FetchTransactionStatus'

    // return resp.content;
    if (resp.successResponse) {
      console.log('NIPS Validation Resp:', resp.successResponse);
      return resp.successResponse.content;
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'NIPS transaction verification Error:',
      );

      throw new Error('Unable to make request');
    }
  }

  async nipsFundsTransfer(params: {
    toAccountNumber: string;
    accountName: string;
    bankCode: string;
    amount: number;
    narration?: string;
  }): Promise<{
    sessionId: string;
    transactionRef: string;
  }> {
    // TODO: get six digit bank code here
    // const sixDigitbankCode = '999998';
    const sixDigitbankCode = getBankByOldBankCode(params.bankCode);

    // do name enquiry
    const nameEqResp = await this.nipsNameEnquiry({
      bankCode: sixDigitbankCode,
      accountNumber: params.toAccountNumber,
    });

    // tx ref
    const transactionRef = `TX-IDB-${StringUtil.generateRandomDigits(
      10,
    )}T${new Date().getTime()}`;

    const payload: NipsTransferRequest = {
      nameEnquirySessionID: nameEqResp.sessionID,
      transactionCode: '23220230315165552',
      channelCode: 1,
      paymentReference: transactionRef, // '23031516545865048955478|tes1',
      amount: params.amount,
      creditAccountName: params.accountName, // 'MOSAKU OLUWASEGUN AYOBAMI',
      creditAccountNumber: params.toAccountNumber, // '0051762787',
      originatorName: process.env.ONE_SANDBOX_ORIGINATOR_NAME ?? '', // 'VF GLOBAL SERVICES NIGERIA LTD',
      branchCode: 'NG0020015',
      customerID: process.env.ONE_SANDBOX_CUSTOMER_ID ?? '', // '68860',
      currencyCode: 'NGN',
      ledgerCode: '1200',
      subAccountCode: '0',
      nameEnquiryResponse: nameEqResp.responseCode,
      debitAccountNumber: this.debitAccountNumber, // '0076894759',
      beneficiaryBankCode: sixDigitbankCode,
      originatorBVN: '22143118079',
      beneficiaryBVN: '22257015808',
      beneficiaryKYCLevel: '3',
      originatorKYCLevel: '3',
      transactionLocation: '41.40338, 2.17403',
      appId: 45,
      priorityLevel: 1,
      isWalletTransaction: false,
    };

    const targetToken = await this.getToken();
    const resp = await this.httpRequestEncrypted<
      NipsTransferRequest,
      NipsTransferResponse
    >(
      '/gateway/nipoutwardtransaction/api/v1/nipoutwardtransaction/fundstransfer',
      {
        data: payload,
        targetBearer: targetToken.bearerToken ?? '',
      },
    );

    // return resp.content;

    if (resp.successResponse) {
      console.log('NIPS Funds transfer Resp:', resp.successResponse);
      //   return resp.successResponse.content;
      return {
        sessionId: nameEqResp.sessionID,
        transactionRef,
      };
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'NIPS Funds transfer Error:',
      );
      throw new Error('Unable to make request');
    }
  }

  async getToken(type = 'nips'): Promise<GetTokenResponseData> {
    if (type === 'nips') {
      return {
        bearerToken: process.env.ONE_SANDBOX_NIP_TARGET_TOKEN ?? '',
        expiryTime: '0',
      };
    }

    const timeNow = new DateStamp(new Date().getTime());
    timeNow.addMinutes(-30);

    if (
      this.nipsAuthTime !== 0 &&
      this.nipsAuthTime >= timeNow.value()[0] &&
      this.nipsAuthData
    ) {
      return this.nipsAuthData;
    }

    const channelId = process.env.ONE_SAND_BOX_APP_ID ?? '';

    const resp = await this.httpRequestEncrypted<any, GetTokenResponse>(
      `/gateway/fundtransfer/api/v1/authentication/gettoken?channelId=${channelId}`,
      {
        method: RequestMethods.GET,
      },
    );

    if (resp.successResponse) {
      this.nipsAuthData = resp.successResponse.content;
      this.nipsAuthTime = new Date().getTime();
      return resp.successResponse.content;
    } else {
      console.log(resp.errorResponse, resp.httpStatusCode);
      throw new Error('Token Error: Unable to make request');
    }
  }

  async signIn(): Promise<SignInResponseData> {
    const timeNow = new DateStamp(new Date().getTime());
    timeNow.addMinutes(-30);

    if (
      this.authTime !== 0 &&
      this.authTime >= timeNow.value()[0] &&
      this.authData
    ) {
      return this.authData;
    }

    console.log('SIGN IN TEST:');

    const payload: SignInRequest = {
      email: process.env.ONE_SAND_BOX_EMAIL ?? '',
      password: process.env.ONE_SAND_BOX_PASSWORD as string,
    };
    console.log('signIn payload:', payload);
    const resp = await this.httpRequest<SignInRequest, SignInResponse>(
      '/gateway/sandbox/api/Accounts/SignIn',
      {
        data: payload,
      },
    );

    // return resp.content;

    if (resp.successResponse) {
      this.authData = resp.successResponse.content;
      this.authTime = new Date().getTime();
      return resp.successResponse.content;
    } else {
      console.log(resp.errorResponse, resp.httpStatusCode);
      throw new Error('Unable to make request');
    }
  }

  async getStatement(params: {
    startDate: number;
    endDate: number;
  }): Promise<ListSterlingStatementResponseData> {
    const startDate = new Date(params.startDate);
    const endDate = new Date(params.endDate);
    const payload: ListSterlingStatementRequest = {
      from: `${startDate.getDate()}/${startDate.getMonth()}/${startDate.getFullYear()}`,
      to: `${endDate.getDate()}/${endDate.getMonth()}/${endDate.getFullYear()}`,
      //   from: `03/01/2023`,
      //   to: `06/01/2023`,
      account: this.debitAccountNumber,
      code: '232',
    };

    const targetToken = await this.getToken('sterling');
    const resp = await this.httpRequestEncrypted<
      ListSterlingStatementRequest,
      ListSterlingStatementResponse
    >(
      `/gateway/bank-account-statement/api/bankaccountstatement/generateuplaccountstatementrequest`,
      {
        data: payload,
        targetBearer: targetToken.bearerToken ?? '',
      },
    );

    if (resp.successResponse) {
      return resp.successResponse.content;
    } else {
      this.logError(
        {
          errorResponse: resp.errorResponse,
          httpStatusCode: resp.httpStatusCode,
        },
        'Account Statment Error:',
      );

      throw new Error('Account Statement: Unable to make request');
    }
  }

  private async httpRequestEncrypted<T, K>(
    url: string,
    {
      method = RequestMethods.POST,
      data,
      targetBearer,
    }: {
      method?: RequestMethods;
      data?: T;
      targetBearer?: string;
    },
  ): Promise<{
    successResponse?: K;
    errorResponse?: any;
    httpStatusCode: string;
  }> {
    try {
      await this.signIn();

      console.log(
        'URL:',
        `${this.baseUrl}${url}`,
        'Header:',
        {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.authData?.accessToken}`,
          Targetbearer: targetBearer ? `Bearer ${targetBearer}` : '',
          AppId: this.appID,
        },
        {
          data,
        },
      );

      let resp: AxiosResponse<any, any>;

      if (data) {
        resp = await axios({
          method,
          url: `${this.baseUrl}${url}`,
          data: `{
            "data": "${encryptAES(
              JSON.stringify(data),
              this.sharedKey,
              this.sharedVector,
            )}"
        }`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.authData?.accessToken}`,
            Targetbearer: targetBearer ? `Bearer ${targetBearer}` : '',
          },
        });
      } else {
        resp = await axios({
          method,
          url: `${this.baseUrl}${url}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.authData?.accessToken}`,
            Targetbearer: targetBearer ? `Bearer ${targetBearer}` : '',
          },
        });
      }

      // console.log(resp.data);
      const decodedStr = decryptAES(
        resp.data.Data,
        this.sharedKey,
        this.sharedVector,
      );
      const jsonResp = JSON.parse(decodedStr);

      return {
        successResponse: jsonResp as K,
        httpStatusCode: resp.status.toString(),
      };
    } catch (e) {
      // console.log(e);
      if (e.response && e.response.data) {
        return {
          errorResponse: e.response.data,
          httpStatusCode: e.response.status.toString(),
        };
      }
      throw e;
    }
  }

  private async httpRequest<T, K>(
    url: string,
    {
      method = RequestMethods.POST,
      data,
    }: {
      method?: RequestMethods;
      data?: T;
    },
  ): Promise<{
    successResponse?: K;
    errorResponse?: any;
    httpStatusCode: string;
  }> {
    try {
      console.log('REQUIEST:', `${this.baseUrl}${url}`, data, method);
      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.authData?.accessToken}`,
          AppId: this.appID,
        },
        responseType: 'text',
      });

      // console.log(resp.data);

      return {
        successResponse: resp.data as K,
        httpStatusCode: resp.status.toString(),
      };
    } catch (e) {
      // console.log(e);
      if (e.response && e.response.data) {
        return {
          errorResponse: e.response.data,
          httpStatusCode: e.response.status.toString(),
        };
      }
      throw e;
    }
  }

  // private generateRandomDigits(n: number): string {
  //   if (n <= 0) {
  //     throw new Error('the number of digits must be positive');
  //   }

  //   let result = '';
  //   let remainingDigits = n;

  //   while (remainingDigits > 0) {
  //     let maxDigits = 18; // Similar logic to Go's max digits a number can have
  //     if (remainingDigits < maxDigits) {
  //       maxDigits = remainingDigits;
  //     }

  //     // Calculate the range for the random number generation based on maxDigits
  //     const maxNumber = BigInt('1' + '0'.repeat(maxDigits)) - BigInt(1);
  //     const minNumber = BigInt('1' + '0'.repeat(maxDigits - 1));

  //     // Generate a random BigInt in the range [minNumber, maxNumber]
  //     const randomNumber = this.cryptoRandomBigInt(minNumber, maxNumber);
  //     const format = `${randomNumber.toString().padStart(maxDigits, '0')}`;

  //     result += format;
  //     remainingDigits -= maxDigits;
  //   }

  //   // Ensure the result is exactly n digits (important if the first batch has leading zeros)
  //   return result.slice(0, n);
  // }

  private generateSessionId(): string {
    const timeStamp = new Date().getTime().toString();
    const randomStr = StringUtil.generateRandomDigits(30 - timeStamp.length - 6);
    const sessionId = `000002${timeStamp}${randomStr}`;

    return sessionId;
  }

  private logError(
    resp: {
      errorResponse: any;
      httpStatusCode: string;
    },
    label: string,
  ): void {
    console.log('<<< Error HTTP CODE>>>', resp.httpStatusCode);
    if (resp.errorResponse && resp.errorResponse.Data) {
      const decodedStr = decryptAES(
        resp.errorResponse.Data,
        this.sharedKey,
        this.sharedVector,
      );
      const jsonResp = JSON.parse(decodedStr);

      console.log(label, jsonResp);
    }
  }
}
