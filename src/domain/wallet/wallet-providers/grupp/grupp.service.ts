/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import axios from 'axios';
import {
  CreateTransactionPayload,
  CreateTransactionResponse,
  CreateTransactionResponseData,
  GetBalanceResponse,
  ListBanksResponse,
  TransactionListResponseData,
  TransactionListQueryPayload,
  TransactionListResponse,
  ValidateAccountNumberResponseData,
  ValidateAccountNumberPayload,
  ValidateAccountNumberResponse,
  TransactionDetailResponse,
  TransactionDetailResponseData,
} from './grupp.types';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from 'src/core/types/enums';
// import * as crypto from 'crypto';
import { AppInputException } from 'src/core/exceptions';
import { WalletService } from '../../wallet.service';
import { schoolableTransactionCallback } from 'src/core/http/http-client.service';
import { WalletTransactionService } from '../../wallet-transaction/wallet-transaction.service';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class GruppService {
  private baseUrl: string;
  private secretKey: string;
  private userName: string;
  private password: string;
  private bankerId: string;
  private token: string;
  private readonly schoolableV2Url =
    'https://zeqbthpjupsrvxexgfja.supabase.co/functions/v1/virtual-account/schoolable-v3/callback';

  constructor(
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    readonly walletTxService: WalletTransactionService,
  ) {
    this.secretKey = process.env.GRUPP_SECRET_KEY ?? '';
    this.password = process.env.GRUPP_PASSWORD ?? '';
    this.userName = process.env.GRUPP_USERNAME ?? '';
    this.baseUrl = process.env.GRUPP_BASE_URL ?? '';
    this.bankerId = process.env.GRUPP_BANKER_ID ?? '';

    this.token = Buffer.from(this.userName + ':' + this.password).toString(
      'base64',
    );
  }

  async getWalletBalance(): Promise<GetBalanceResponse> {
    const resp = await this.httpRequest<any, GetBalanceResponse>(
      '/wallet-balance',
      {
        method: RequestMethods.GET,
      },
    );

    return resp;
  }

  async listWalletTransaction(
    params: TransactionListQueryPayload,
  ): Promise<TransactionListResponseData> {
    let url = '/transaction';

    if (params.customerIdentifier) {
      url = `${params.customerIdentifier}/transaction`;
    }
    const resp = await this.httpRequest<any, TransactionListResponse>(url, {
      method: RequestMethods.GET,
    });

    return resp.data;
  }

  async getTransactionByReference(
    reference: string,
  ): Promise<TransactionDetailResponseData> {
    const resp = await this.httpRequest<any, TransactionDetailResponse>(
      `/transaction/${reference}/details`,
      {
        method: RequestMethods.GET,
      },
    );

    return resp.data;
  }

  async listBanks(): Promise<ListBanksResponse> {
    const resp = await this.httpRequest<any, ListBanksResponse>('/banks', {
      method: RequestMethods.GET,
    });

    return resp;
  }

  async handlePendingOutflows(): Promise<void> {
    const pageSize = 10;
    const pendingTransactions = await this.walletTransactionRepo.findAll({
      where: {
        status: 'pending',
        externalWalletProvider: 'grupp',
      },
      limit: pageSize,
    });

    for (const tx of pendingTransactions) {
      // const ref = `${tx.fromAccountNumber}___${tx.id}`;
      const callbackMetaData = tx.callbackMetaData;

      if (!callbackMetaData) continue;

      const ref = callbackMetaData.transactionReference;
      console.log('Fetching status for Ref:', ref);
      const resp = await this.getTransactionByReference(ref);

      try {
        if (resp.Status.toLocaleLowerCase().includes('successful')) {
          tx.status = WalletTransactionStatus.SUCCESSFUL;
          tx.callbackMetaData = {
            ...tx.callbackMetaData,
            requery: resp,
          };
          tx.changed('callbackMetaData', true);
          await tx.save();

          await schoolableTransactionCallback({
            accountNumber: tx.fromAccountNumber ?? '',
            amount: Number(tx.amount),
            payload: {},
            type: 'outflow',
            reference: tx.clientRef ?? '',
            status: 'success',
            provider: 'grupp',
          });
        } else if (
          resp.Status.toLocaleLowerCase().includes('refunded') ||
          resp.Status.toLocaleLowerCase().includes('failed')
        ) {
          tx.status = WalletTransactionStatus.FAILED;
          tx.callbackMetaData = {
            ...tx.callbackMetaData,
            requery: resp,
            reversalRequery: resp,
          };
          tx.changed('callbackMetaData', true);
          await tx.save();

          const success = await this.walletService.fundWallet({
            accountNumber: tx.fromAccountNumber ?? '',
            amount: Math.abs(tx.amount),
            memo: `Transfer Reversal: N${tx.amount} to ${tx.fromAccountNumber}`,
          });

          // if (!success) {
          //   throw new AppInputException('Failed to reverse transaction');
          // }

          await this.walletTxService.createWalletTransaction({
            amount: Math.abs(Number(tx.amount)),
            toAccountNumber: tx.fromAccountNumber,
            memo: `Transfer Reversal: N${Math.abs(Number(tx.amount))} to ${
              tx.fromAccountNumber
            }`,
            paymentMethod: PaymentMethod.WALLET_TO_WALLET,
            type: WalletTransactionType.INTERNAL,
            customerName: tx.customerName,
            status: success
              ? WalletTransactionStatus.SUCCESSFUL
              : WalletTransactionStatus.FAILED,
            ownerId: tx.ownerId,
            organizationId: tx.organizationId,
            reversedTxId: tx.id,
            callbackMetaData: resp,
          });

          await schoolableTransactionCallback({
            accountNumber: tx.fromAccountNumber ?? '',
            amount: Math.abs(Number(tx.amount)),
            payload: {},
            type: 'outflow',
            reference: tx.clientRef ?? '',
            status: 'failed',
            provider: 'grupp',
          });
        } else {
          console.log('Unable to determine state:', resp);
        }
      } catch (e) {
        console.log(e);
      }
    }
  }

  async reverseTransaction(params: { transactionId: string }): Promise<void> {
    const pendingTransaction = await this.walletTransactionRepo.findOne({
      where: {
        externalWalletProvider: 'grupp',
        id: params.transactionId,
      },
    });
 
    if (!pendingTransaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    if (!pendingTransaction.callbackMetaData) {
      throw new AppInputException('Callback meta data missing');
    }

    // if (
    //   pendingTransaction.callbackMetaData.reversalRequery &&
    //   pendingTransaction.callbackMetaData.reversalRequery.Status.toLocaleLowerCase().includes(
    //     'refunded',
    //   )
    // ) {
    //   throw new AppInputException('Transaction already reversed');
    // }

    if (
      pendingTransaction.callbackMetaData.reversalRequery &&
      (pendingTransaction.callbackMetaData.reversalRequery.Status.toLocaleLowerCase().includes(
        'refunded',
      ) ||
        pendingTransaction.callbackMetaData.reversalRequery.Status.toLocaleLowerCase().includes(
          'failed',
        ))
    ) {
      throw new AppInputException('Transaction already reversed');
    }

    const ref = pendingTransaction.callbackMetaData.transactionReference;
    const resp = await this.getTransactionByReference(ref);

    if (resp.Status.toLocaleLowerCase().includes('successful')) {
      throw new AppInputException('Transaction already successful');
    } else if (
      resp.Status.toLocaleLowerCase().includes('refunded') ||
      resp.Status.toLocaleLowerCase().includes('failed')
    ) {
      pendingTransaction.callbackMetaData = {
        ...pendingTransaction.callbackMetaData,
        reversalRequery: resp,
      };
      pendingTransaction.changed('callbackMetaData', true);
      pendingTransaction.status = WalletTransactionStatus.FAILED;
      await pendingTransaction.save();

      const success = await this.walletService.fundWallet({
        accountNumber: pendingTransaction.fromAccountNumber ?? '',
        amount: Math.abs(pendingTransaction.amount),
        memo: `Transfer Reversal: N${pendingTransaction.amount} to ${pendingTransaction.fromAccountNumber}`,
      });

      await this.walletTxService.createWalletTransaction({
        amount: Math.abs(Number(pendingTransaction.amount)),
        toAccountNumber: pendingTransaction.fromAccountNumber,
        memo: `Transfer Reversal: N${Math.abs(
          Number(pendingTransaction.amount),
        )} to ${pendingTransaction.fromAccountNumber}`,
        paymentMethod: PaymentMethod.WALLET_TO_WALLET,
        type: WalletTransactionType.INTERNAL,
        customerName: pendingTransaction.customerName,
        status: success
          ? WalletTransactionStatus.SUCCESSFUL
          : WalletTransactionStatus.FAILED,
        ownerId: pendingTransaction.ownerId,
        organizationId: pendingTransaction.organizationId,
        reversedTxId: pendingTransaction.id,
        callbackMetaData: resp,
      });

      if (!success) {
        throw new AppInputException('Failed to reverse transaction');
      }
    }
  }

  async forceReversal(params: {
    reversalTxId: string
  }): Promise<void> {
    const pendingTransaction = await this.walletTransactionRepo.findOne({
      where: {
        reversedTxId: params.reversalTxId,
      },
    });
 
    if (!pendingTransaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    if(pendingTransaction.status === WalletTransactionStatus.SUCCESSFUL) {
      throw new AppInputException('Transaction already reversed')
    }

    if(pendingTransaction.callbackMetaData && pendingTransaction.callbackMetaData.message === 'forced reversal') {
      throw new AppInputException('Transaction already forced reversed')
    }

    const success = await this.walletService.fundWallet({
      accountNumber: pendingTransaction.fromAccountNumber ?? '',
      amount: Math.abs(pendingTransaction.amount),
      memo: `Transfer Reversal: N${pendingTransaction.amount} to ${pendingTransaction.fromAccountNumber}`,
    });

    if(success) {
      pendingTransaction.status = WalletTransactionStatus.SUCCESSFUL;
      pendingTransaction.callbackMetaData = {
        message: 'Forced reversal'
      };
      pendingTransaction.changed('callbackMetaData', true);
      await pendingTransaction.save();
    }
  }

  async validateAccountNumber(
    params: ValidateAccountNumberPayload,
  ): Promise<ValidateAccountNumberResponseData> {
    const resp = await this.httpRequest<
      ValidateAccountNumberPayload,
      ValidateAccountNumberResponse
    >('/validate-account', {
      data: params,
    });

    if (!resp.status) {
      throw new AppInputException('Account number validation failed!!!');
    }

    return resp.data;
  }

  async initiateExternalTransfer(
    params: Omit<CreateTransactionPayload, 'type'>,
  ): Promise<CreateTransactionResponseData> {
    await this.validateAccountNumber({
      bankCode: params.bankCode,
      accountNumber: params.accountNumber,
    });

    const resp = await this.httpRequest<
      CreateTransactionPayload,
      CreateTransactionResponse
    >('/transaction', {
      data: {
        ...params,
        type: 'TRANSFER',
      },
    });

    return resp.data;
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
  ): Promise<K> {
    try {
      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${this.token}`,
          bankerId: this.bankerId,
        },
      });

      // console.log(resp.data);

      return resp.data;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
