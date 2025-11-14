import { Inject, Injectable, forwardRef } from '@nestjs/common';
import axios from 'axios';
import { StringUtil } from 'src/core/utils/string-util';
import { InitialExternalTransferResponse, InitialExternalTransferResponseData, InitiateExternalBankTransferRequest, PalmpayCommonPayload, PalpayCallbackPayload, QueryBankAccountRequest, QueryBankAccountResponse, QueryTransactionStatusRequest, QueryTransactionStatusResponse, QueryTransactionStatusResponseData } from './palmpay.types';
import * as crypto from 'crypto';
import { AppInputException } from 'src/core/exceptions';
import { getBankByOldBankCode } from '../bank-list';
import { schoolableTransactionCallback } from 'src/core/http/http-client.service';
import { WalletService } from '../../wallet.service';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

const PEM_BEGIN_PRIVATE = '-----BEGIN PRIVATE KEY-----\n';
const PEM_END_PRIATE = '\n-----END PRIVATE KEY-----';

const PEM_BEGIN_PUBLIC = '-----BEGIN PUBLIC KEY-----\n';
const PEM_END_PUBLIC = '\n-----END PUBLIC KEY-----';

@Injectable()
export class PalmpayService {
  private baseUrl: string;
  private mechantPublicKey: string;
  private mechantPrivateKey: string;
  private palmpayPublicKey: string;
  private palmpayAppID: string;
  private callbackUrl: string;

  constructor(@Inject(forwardRef(() => WalletService)) private readonly walletService: WalletService) {
    this.baseUrl = process.env.PALPAY_BASE_URL ?? '';
    this.mechantPublicKey = process.env.PALMPAY_MECHANT_PUBLIC_KEY ?? '';
    this.mechantPrivateKey= process.env.PALMPAY_MECHANT_PRIVATE_KEY ?? '';
    this.palmpayPublicKey = process.env.PALMPAY_PRIVATE_KEY ?? '';
    this.palmpayAppID = process.env.PALMPAY_APP_ID ?? '';
    this.callbackUrl = process.env.PALMPAY_IDBANC_CALLBACK_URL ?? '';

    if (!this.mechantPrivateKey.startsWith(PEM_BEGIN_PRIVATE)) {
        this.mechantPrivateKey = PEM_BEGIN_PRIVATE + this.mechantPrivateKey;
    }

    if (!this.mechantPrivateKey.endsWith(PEM_END_PRIATE)) {
        this.mechantPrivateKey = this.mechantPrivateKey + PEM_END_PRIATE;
    }


    if (!this.mechantPublicKey.startsWith(PEM_BEGIN_PUBLIC)) {
        this.mechantPublicKey = PEM_BEGIN_PUBLIC + this.mechantPublicKey;
    }

    if (!this.mechantPublicKey.endsWith(PEM_END_PUBLIC)) {
        this.mechantPublicKey = this.mechantPublicKey + PEM_END_PUBLIC;
    }

    if (!this.palmpayPublicKey.startsWith(PEM_BEGIN_PUBLIC)) {
        this.palmpayPublicKey = PEM_BEGIN_PUBLIC + this.palmpayPublicKey;
    }

    if (!this.palmpayPublicKey.endsWith(PEM_END_PUBLIC)) {
        this.palmpayPublicKey = this.palmpayPublicKey + PEM_END_PUBLIC;
    }
  }

  async queryBank(params: { accountNumber: string, bankCode: string }): Promise<{
    accountName: string | undefined;
  }> {
    const resp = await this.httpRequest<
    QueryBankAccountRequest,
    QueryBankAccountResponse
    >('/api/v2/payment/merchant/payout/queryBankAccount', {
      data: {
        ...this.commonPayload(),
        bankCode: params.bankCode,
        bankAccount: params.accountNumber,
      },
    });

    console.log('Response:', resp);

    if (!resp.successResponse) {
      return resp.errorResponse;
    }

    return {
      accountName: resp.successResponse.data.accountName,
    };
  }

  async initiateExternalBankTransfer(params: {
    amount: number;
    accountNumber: string;
    accountName: string;
    bankCode: string;
    phoneNumber?: string;
    transactionRef: string;
    memo?: string;
  }): Promise<InitialExternalTransferResponseData> {
    const resp = await this.httpRequest<
    InitiateExternalBankTransferRequest,
    InitialExternalTransferResponse
    >('/api/v2/merchant/payment/payout', {
      data: {
        ...this.commonPayload(),
        orderId: params.transactionRef,
        token: "000000",
        payeeName: params.accountName,
        payeeBankCode: getBankByOldBankCode(params.bankCode),
        payeeBankAccNo: params.accountNumber,
        payeePhoneNo: params.phoneNumber ?? '',
        amount: params.amount,
        currency: 'NGN',
        notifyUrl: this.callbackUrl, // TODO: supply supabase url here
        remark: params.memo ?? '',
      },
    });

    console.log('Response:', resp);

    if (!resp.successResponse) {
      console.log(resp.errorResponse);
      throw new AppInputException('Error initiating external transfer')
    }

    return resp.successResponse.data;
  }

  async queryPaymentStatus(params: {
    transactionRef: string;
    palmpayOrderNumber: string;
  }): Promise<QueryTransactionStatusResponseData> {
    const resp = await this.httpRequest<
    QueryTransactionStatusRequest,
    QueryTransactionStatusResponse
    >('/api/v2/merchant/payment/queryPayStatus', {
      data: {
        ...this.commonPayload(),
       orderId: params.transactionRef,
       orderNumber: params.palmpayOrderNumber,
      },
    });

    console.log('Response:', resp);

    if (!resp.successResponse) {
      console.log(resp.errorResponse)
      throw new AppInputException('Unable to query transaction status')
    }

    return resp.successResponse.data;
  }

  verifyCallback(params: {
    signature: string;
    data: string;
  }): boolean {
    // The signature to verify (from the signing process, usually in 'hex' or 'base64' format)
    const signature = 'signature_in_hex_or_base64';

    // Create the verifier object
    const verifier = crypto.createVerify('sha256'); // Use the same hash algorithm as when signing
    verifier.update(params.data); // Add the data to verify
    verifier.end(); // End the stream

    // Verify the signature using the public key
    const isValid = verifier.verify(this.palmpayPublicKey, params.signature, 'hex'); // Specify the signature encoding (e.g., 'hex' or 'base64')

    if (isValid) {
      console.log('Signature is valid.');
      return true;
    } else {
      console.log('Signature is NOT valid.');
      return false;
    }
  }

  async handleOutflow(payload: PalpayCallbackPayload): Promise<boolean> {
    console.log(payload);
    const ref = payload.orderId;
    const amount = payload.amount;
    const isCompleted =  Number(payload.orderStatus) === 2;
    const isSuccessfull = Number(payload.orderStatus) === 2;
    const sessionId = payload.sessionId;

    if (isNaN(amount)) {
      throw new AppInputException('Invalid Amount');
    }

    if (!ref) {
      throw new AppInputException('Invalid Reference');
    }

    const split = (ref as string).split('___');

    if (split.length !== 2) {
      throw new AppInputException('Invalid Reference Format');
    }

    const accountNumber = split[0];
    const txRef = split[1];
    let callBackStatus = false;

    if (isCompleted && isSuccessfull) {
      callBackStatus = true;
    }

    const res = await this.walletService.handleOutflow({
      accountNumber,
      amount,
      txRef,
      callbackStatus: callBackStatus,
      isCallbackHandler: true,
      sessionId,
      shortReference: '',
      callbackMetaData: payload,
    });

    if (isCompleted && isSuccessfull) {
      // TODO: SEND SUCCESS V2 CALLBACK HERE
      try {
        const userAccount = await this.walletService.getUserAccount(
          accountNumber,
        );
        await schoolableTransactionCallback({
          accountNumber: userAccount.accountNumber,
          amount: Number(amount),
          payload,
          type: 'outflow',
          reference: res.reference ?? '',
          // reference: payload.supabaseReference,
          status: 'success',
          provider: 'palmpay'
        });
      } catch (e) {
        console.log(e);
      }
    } else {
      const userAccount = await this.walletService.getUserAccount(
        accountNumber,
      );

      await schoolableTransactionCallback({
        accountNumber: userAccount.accountNumber,
        amount: Number(amount),
        payload,
        type: 'outflow',
        reference: res.reference ?? '',
        status: 'failed',
        provider: 'palmpay'
      });
    }

    return res.success;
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
      // console.log({
      //   method,
      //   url: `${this.baseUrl}${url}`,
      //   data,
      //   headers: {
      //     'Content-Type': 'application/json',
      //     CountryCode: 'NG',
      //     Authorization: `Bearer ${this.palmpayAppID}`,
      //     Signature: data ? this.signPayload(data) : '',
      //   },
      // });

      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            CountryCode: 'NG',
            Authorization: `Bearer ${this.palmpayAppID}`,
            Signature: data ? this.signPayload(data) : '',
          },
      });

      // console.log(resp.data);

      //   return resp.data;

      if(resp.data.respCode === '00000000') {
        return {
            successResponse: resp.data as K,
            httpStatusCode: resp.status.toString(),
          };
      } else {
        return {
            errorResponse: resp.data,
            httpStatusCode: resp.status.toString(),
          }
      }

      
    } catch (e) {
      if (e.response && e.response.data) {
        return {
          errorResponse: e.response.data,
          httpStatusCode: e.response.status.toString(),
        };
      }
      throw e;
    }
  }

  private signPayload(params: Record<string, any>): string {
    let strA = '';
    for(const k of Object.keys(params).sort()) {
      if (typeof params[k] === "undefined" || params[k] === "") {
        continue;
      }

      if(strA) {
          strA += '&'
      }
  
      strA += `${k}=${params[k]}`
    }

    const md5Str = crypto.createHash('md5').update(strA).digest('hex').toUpperCase()

    return this.rsa(md5Str);
  }

  private rsa(data: string): string {
    const signer = crypto.createSign('sha1WithRSAEncryption');
    signer.update(data);
    signer.end();
    const signature = signer.sign(this.mechantPrivateKey, 'base64');

    return signature;
  }

  private commonPayload(): PalmpayCommonPayload {
    return {
        "requestTime": new Date().getTime(),
        "version": "V1.1",
        // "version": "V2.0",
        "nonceStr": StringUtil.generateAuthApiKey(32),
    }
  }
}

