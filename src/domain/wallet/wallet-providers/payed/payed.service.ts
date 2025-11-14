/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import axios from 'axios';
import {
  CreateVirtualAccountAsyncResponse,
  CreateVirtualAccountSyncResponse,
  InitiateExternalBankTransferRequest,
  InitiateExternalBankTransferResponse,
  ListBanksResponse,
  PayedEventPayload,
  ResolveAccountNameRequest,
  ResolveAccountNameResponse,
  CreateVirtualAccountSyncRequest,
  CreateVirtualAccountAsyncRequest,
  UpdateVirtualAccountSyncRequest,
} from './payed.types';
import { WalletService } from '../../wallet.service';
import { AppInputException } from '../../../../core/exceptions';
import {
  PaymentMethod,
  WalletProvider,
  WalletTransactionStatus,
  WalletTransactionType,
} from '../../../../core/types/enums';
import { WalletTransactionService } from '../../wallet-transaction/wallet-transaction.service';
import { sequelizeFactory } from '../../../../core/database/util';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
// import * as crypto from 'crypto';
import { PoolWalletTransactionsPaginationQueryDto } from '../../dto/provider.dto';
import { GruppService } from '../grupp/grupp.service';
import { schoolableTransactionCallback } from 'src/core/http/http-client.service';
import { IposUtilService } from 'src/domain/pos-terminal/ipos/ipos-util.service';
import { PalmpayService } from '../palmpay/palmpay.service';
// import { v4 as uuidv4 } from 'uuid';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class PayedService {
  constructor(
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    private readonly transactionLimitService: TransactionLimitService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    private readonly gruppService: GruppService,
    private readonly palmpayService: PalmpayService,
    @Inject(forwardRef(() => IposUtilService))
    private readonly iposUtilService: IposUtilService,
  ) {
    this.baseUrl = process.env.PAYED_PROVIDER_URL as string;
    this.token = process.env.PAYED_PROVIDER_TOKEN as string;
    this.accountId = process.env.PAYED_PROVIDER_ACCOUNT_ID as string;

    this.baseUrl2 = process.env.OUTFLOW_PAYED_PROVIDER_URL as string;
    this.token2 = process.env.OUTFLOW_PAYED_PROVIDER_TOKEN as string;
    this.accountId2 = process.env.OUTFLOW_PAYED_PROVIDER_ACCOUNT_ID as string;

    console.log(this.baseUrl, this.token, this.accountId);
  }
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly accountId: string;
  private readonly baseUrl2: string;
  private readonly token2: string;
  private readonly accountId2: string;
  // private readonly schoolableV2Url =
  //   'https://zeqbthpjupsrvxexgfja.supabase.co/functions/v1/virtual-account/schoolable-v3/callback';
  // private readonly cafeoneUrl = process.env.CAFEONE_BASE_URL;

  private sequelize = sequelizeFactory();

  async createVirtualAccountAsync(
    payload: CreateVirtualAccountAsyncRequest,
  ): Promise<CreateVirtualAccountAsyncResponse> {
    console.log(payload);

    const resp = await this.httpRequest<
      CreateVirtualAccountAsyncRequest,
      CreateVirtualAccountAsyncResponse
    >(`/accounts/${this.accountId}/customers`, {
      data: payload,
    });

    return resp;
  }

  async createVirtualAccountSync(
    payload: CreateVirtualAccountSyncRequest,
  ): Promise<CreateVirtualAccountSyncResponse> {
    console.log(payload);

    const resp = await this.httpRequest<
      CreateVirtualAccountSyncRequest,
      CreateVirtualAccountSyncResponse
    >(`/accounts/${this.accountId}/reserved-nubans`, {
      data: {
        ...payload,
        make_default: true,
      },
    });

    return resp;
  }

  async updateVirtualAccountSync(
    payload: UpdateVirtualAccountSyncRequest,
  ): Promise<any> {
    console.log(payload);

    const resp = await this.httpRequest<UpdateVirtualAccountSyncRequest, any>(
      `/customers/${this.accountId}`,
      {
        data: payload,
      },
    );

    return resp;
  }

  async getVirtualAccountAsync(
    accountProfileId: string,
  ): Promise<CreateVirtualAccountAsyncResponse> {
    const resp = await this.httpRequest<
      string,
      CreateVirtualAccountAsyncResponse
    >(`/accounts/${accountProfileId}/customers`, {
      method: RequestMethods.GET,
    });

    return resp;
  }

  async getBaseWallet(): Promise<
    | {
        balance: number;
        accountNumber: string;
        accountName: string;
        bankName: string;
        bankCode: string;
      }
    | undefined
  > {
    const resp = await this.httpRequest<string, any>(
      `/accounts/${this.accountId}`,
      {
        method: RequestMethods.GET,
      },
    );

    if (resp.data.wallet && resp.data.wallet.reserved_bank_account) {
      return {
        balance: resp.data.wallet.available_balance as number,
        accountName: resp.data.wallet.reserved_bank_account.account_name,
        accountNumber: resp.data.wallet.reserved_bank_account.account_number,
        bankName: resp.data.wallet.reserved_bank_account.bank_name,
        bankCode: resp.data.wallet.reserved_bank_account.bank_code,
      };
    }
  }

  async payedCallbackHandler(payload: PayedEventPayload<any>) {
    const eventName = payload.event;
    let success = false;

    switch (eventName) {
      case 'customer_virtual_account':
        success = await this.linkWalletProvider(payload.data);

        if (!success) {
          throw new AppInputException('Unable to link virtual accounts');
        }
        break;
      case 'customer_inflow':
        success = await this.handleInflow(payload.data);

        if (!success) {
          throw new AppInputException('Unable to fund customer account');
        }
        break;
      case 'inflow':
        success = await this.handleInflow(payload.data);

        if (!success) {
          throw new AppInputException('Unable to fund account');
        }
        break;
      case 'transfer':
        success = await this.handleOutflow(payload.data);

        if (!success) {
          throw new AppInputException(
            'Unable to perform external transfers on customer account!',
          );
        }
        break;
      default:
        console.log(payload);
        throw new AppInputException('Invalid Event type');
    }
  }

  async linkVirtualAccountAsync(params: {
    accountNumber: string;
  }): Promise<any> {
    const accountNum = params.accountNumber;
    const wallet = await this.walletService.getUserAccount(accountNum);
    const user = await this.userRepo.findOne({
      where: {
        id: wallet.ownerId,
      },
    });

    if (!user) {
      throw new AppInputException('Invalid Account owner!!!');
    }

    const customerEmail = user.dataValues.emailAddress;
    const splittedEmail = customerEmail.split('@');
    const emailAddress = `${splittedEmail[0]}+${accountNum}@${splittedEmail[1]}`;
    const resp = await this.createVirtualAccountAsync({
      addresses: [
        {
          address: ' ',
          label: 'Address Label',
        },
      ],
      contact_gender: 'male',
      emails: [
        {
          email_address: emailAddress,
          label: 'Email Address',
        },
      ],
      phone_numbers: [
        {
          phone_number: `${user.dataValues.phoneNumber}`,
          label: 'phone number',
        },
      ],
      name: `${user.dataValues.firstName} ${user.dataValues.middleName} ${user.dataValues.lastName}`.trim(),
      reference: accountNum,
    });

    return resp;
  }

  async linkVirtualAccountSync(params: {
    accountNumber: string;
    accountName: string;
  }): Promise<any> {
    const accountNum = params.accountNumber;
    const wallet = await this.walletService.getUserAccount(accountNum);
    const user = await this.userRepo.findOne({
      where: {
        id: wallet.ownerId,
      },
    });

    if (!user) {
      throw new AppInputException('Invalid Account owner!!!');
    }

    const resp = await this.createVirtualAccountSync({
      account_name: params.accountName,
      reference: accountNum,
      provider: 'sterling',
    });

    await this.linkWalletProviderSync(resp);

    return resp;
  }

  async initiateExternalBankTransfer(params: {
    amount: number;
    fromWalletAccountNumber: string;
    toExternalAccountNumber: string;
    accountName: string;
    bankName: string;
    bankCode: string;
    memo?: string;
    organizationId?: string;
    ownerId?: string;
    clientRef?: string;
    posSettlementTag?: string;
    attachmentUrl?: string;
    provider?: string;
  }): Promise<InitiateExternalBankTransferResponse> {
    const WALLET_PROVIDER = params.provider ?? process.env.OUTFLOW_PROVIDER ?? 'payed';
    console.log(params);

    // const PAYED_TRANSFER_SERVICE_CHARGE =
    //   this.walletService.computeServiceCharge(params.amount);
    // const PAYED_TRANSFER_SERVICE_CHARGE = 0;

    // const acccount = await this.walletService.getUserAccount(
    //   params.fromWalletAccountNumber,
    // );

    // if (
    //   Number(acccount.balance) <
    //   params.amount + PAYED_TRANSFER_SERVICE_CHARGE
    // ) {
    //   throw new AppInputException('Insufficient Funds!!!');
    // }

    // await this.walletService.checkTransactionLimitByWalletId(
    //   acccount.walletId,
    //   params.amount,
    // );

    const externalAccountDetail = {
      bankName: params.bankName,
      bankCode: params.bankCode,
      accountName: params.accountName,
      accountNumber: params.toExternalAccountNumber,
    };

    const tx = await this.walletService.createOutInflowTx({
      amount: params.amount,
      toAccountNumber: params.toExternalAccountNumber,
      fromAccountNumber: params.fromWalletAccountNumber,
      accountName: params.accountName,
      memo: params.memo, 
      organizationId: params.organizationId,
      ownerId: params.ownerId,
      clientRef: params.clientRef,
      externalAccountDetail: externalAccountDetail,
      posSettlementTag: params.posSettlementTag,
      provider: WALLET_PROVIDER,
      attachmentUrl: params.attachmentUrl,
    });

    // const ref = uuidv4();
    const ref = tx.id;

    const payload: InitiateExternalBankTransferRequest = {
      account_name: params.accountName,
      account_number: params.toExternalAccountNumber,
      bank_code: params.bankCode,
      bank_name: params.bankName,
      amount: params.amount,
      reference: `${params.fromWalletAccountNumber}___${ref}`,
      narration:
        params.memo ??
        `Transfer from ${params.fromWalletAccountNumber} to ${params.toExternalAccountNumber}`,
    };

    let withdrawn = false;

    try {
      const res = await this.walletService.handleOutflow({
        accountNumber: params.fromWalletAccountNumber,
        isCallbackHandler: false,
        callbackStatus: false,
        amount: params.amount,
        txRef: ref,
        bankDetails: externalAccountDetail,
        shortReference: tx.shortTxRef ?? '',
      });
      withdrawn = res.success;

      if (!withdrawn) {
        throw new AppInputException('Unable to initiate withdrawal!!!');
      }

      // TODO: switch this for Grupp
      const resp = await this.initiateTransafer({
        payload,
        provider: WALLET_PROVIDER,
      });

      resp.internalTransactionId = ref;

      if (WALLET_PROVIDER === 'grupp') {
        let gruppStatus = WalletTransactionStatus.PENDING;
        try {
          if (
            resp.transactionStatus &&
            resp.transactionStatus.toLocaleLowerCase().includes('successful')
          ) {
            gruppStatus = WalletTransactionStatus.SUCCESSFUL;

            await schoolableTransactionCallback({
              accountNumber: params.fromWalletAccountNumber,
              amount: Number(params.amount),
              payload,
              type: 'outflow',
              reference: res.reference ?? '',
              // reference: payload.supabaseReference,
              status: 'success',
              provider: WALLET_PROVIDER,
            });
          } else if (
            resp.transactionStatus &&
            resp.transactionStatus.toLocaleLowerCase().includes('failed')
          ) {
            gruppStatus = WalletTransactionStatus.FAILED;

            const success = await this.walletService.fundWallet({
              accountNumber: tx.fromAccount?.accountNumber ?? '',
              amount: tx.amount,
              memo: `Transfer Reversal: N${tx.amount} to ${tx.fromAccount?.accountNumber}`,
            });

            await this.walletTxService.createWalletTransaction({
              amount: Number(tx.amount),
              toAccountNumber: tx.fromAccount?.accountNumber,
              memo: `Transfer Reversal: N${Number(tx.amount)} to ${
                tx.fromAccount?.accountNumber
              }`,
              paymentMethod: PaymentMethod.WALLET_TO_WALLET,
              type: WalletTransactionType.INTERNAL,
              customerName: tx.customerName,
              status: success
                ? WalletTransactionStatus.SUCCESSFUL
                : WalletTransactionStatus.FAILED,
              ownerId: params.ownerId,
              organizationId: tx.organizationId,
              reversedTxId: tx.id,
              callbackMetaData: resp,
            });

            await schoolableTransactionCallback({
              accountNumber: params.fromWalletAccountNumber,
              amount: Number(params.amount),
              payload,
              type: 'outflow',
              reference: res.reference ?? '',
              // reference: payload.supabaseReference,
              status: 'failed',
              provider: WALLET_PROVIDER,
            });
          }
        } catch (e) {
          console.log('Failed to update status for Grupp', e);
        }

        await this.walletTxService.updateTransactionStatus({
          txId: tx.id,
          status: gruppStatus,
          callbackMetaData: resp,
        });
      }

      return resp;
    } catch (e) {
      console.log(e);

      if (withdrawn) {
        await this.walletService.handleOutflow({
          accountNumber: params.fromWalletAccountNumber,
          isCallbackHandler: true,
          callbackStatus: false,
          amount: params.amount,
          txRef: ref,
          shortReference: tx.shortTxRef ?? '',
        });
      } else {
        await this.walletTxService.updateTransactionStatus({
          txId: tx.id,
          status: WalletTransactionStatus.FAILED,
        });
      }

      throw new AppInputException('Unable to transfer funds!!!');
    }
  }

  async resolveAccountName(payload: {
    accountNumber: string;
    bankCode: string;
  }): Promise<ResolveAccountNameResponse> {
    const resp = await this.httpRequest<
      ResolveAccountNameRequest,
      {
        data: ResolveAccountNameResponse;
      }
    >(`/banks/resolve-account`, {
      data: {
        account_number: payload.accountNumber,
        bank_code: payload.bankCode,
      },
    });

    return resp.data;
  }

  async listBanks(): Promise<ListBanksResponse[]> {
    const resp = await this.httpRequest<string, any>(`/banks`, {
      method: RequestMethods.GET,
    });

    return resp.data;
  }

  private async linkWalletProvider(payload: any): Promise<boolean> {
    const emailContacts = payload.customer.emails;
    if (!emailContacts || !emailContacts[0]) {
      throw new AppInputException('Invalid Email contacts');
    }

    // get Ref:
    // const customerEmail = emailContacts[0].email_address as string;
    // const splittedEmail = customerEmail.split('+');
    // const accountNumber = splittedEmail[1].split('@')[0];
    let accountNumber = payload.customer_reference;

    if (!accountNumber) {
      throw new AppInputException('Invalid customer Reference');
    }

    accountNumber = accountNumber as string;

    console.log('account Number:', accountNumber);

    const providerAccountNumber = payload.account_number;
    const bankName = payload.bank_name;
    const bankCode = payload.bank_code;
    const metaData = payload;

    await this.walletService.linkProviderToAccount({
      accountNumber: accountNumber,
      providerAccountNumber,
      provider: WalletProvider.PAYED,
      providerAccountName: '',
      providerBankName: bankName,
      providerBankCode: bankCode,
      metaData,
    });

    return true;
  }

  async linkWalletProviderSync(
    payload: CreateVirtualAccountSyncResponse,
  ): Promise<boolean> {
    let accountNumber = payload.account_reference;

    if (!accountNumber) {
      throw new Error('Invalid Account Reference');
    }

    accountNumber = accountNumber as string;

    console.log('account Number:', accountNumber);

    const providerAccountNumber = payload.account_number;
    const bankName = payload.bank_name;
    const bankCode = payload.bank_code;
    const providerAccountName = payload.account_name;
    const metaData = payload;

    await this.walletService.linkProviderToAccount({
      accountNumber: accountNumber,
      providerAccountNumber,
      provider: WalletProvider.PAYED,
      providerAccountName,
      providerBankName: bankName,
      providerBankCode: bankCode,
      metaData,
    });

    return true;
  }

  async linkExistingWalletProvider(
    payload: CreateVirtualAccountSyncResponse,
    organizationId: string,
  ): Promise<boolean> {
    const accountNumberStr = payload.account_reference;
    const providerAccountNumber = payload.account_number;
    const bankName = payload.bank_name;
    const bankCode = payload.bank_code;
    const providerAccountName = payload.account_name;
    const metaData = payload;

    const splittedAccountNumber = accountNumberStr.split('_');
    let accountNumber = '';

    if (splittedAccountNumber.length > 1) {
      accountNumber = splittedAccountNumber[1];
    } else {
      accountNumber = splittedAccountNumber[0];
    }

    const accountNumberPattern = /^[0-9]{10}$/;

    if (!accountNumberPattern.test(accountNumber)) {
      throw new AppInputException('Invalid Account Number');
    }

    const res = await this.sequelize.transaction(async () => {
      await this.walletService.linkExistingProvider({
        accountNumber,
        providerAccountNumber,
        provider: WalletProvider.PAYED,
        providerAccountName,
        providerBankName: bankName,
        providerBankCode: bankCode,
        metaData,
        organizationId,
      });
      return true;
    });

    return res;
  }

  async listPoolWalletTransactions(
    query: PoolWalletTransactionsPaginationQueryDto,
  ) {
    const pageSize = query.pageSize ?? 50;
    const pageNumber = query.pageNumber ?? 1;
    const type = query.type === 'inflow' ? 'inflow' : 'outflow';

    if (type === 'inflow') {
      const resp = await this.httpRequest<
        any,
        {
          data: any;
          meta: any;
        }
      >(
        `/accounts/${this.accountId}/transactions/?size=${pageSize}&page=${pageNumber}`,
        {
          method: RequestMethods.GET,
        },
      );

      return resp;
    } else {
      const resp = await this.httpRequestOutflow<
        any,
        {
          data: any;
          meta: any;
        }
      >(
        `/accounts/${this.accountId2}/transactions/?size=${pageSize}&page=${pageNumber}`,
        {
          method: RequestMethods.GET,
        },
      );

      return resp;
    }
  }

  async listPoolWalletBalance(type: string) {
    let resp: any = {};

    if (type !== 'inflow') {
      resp = await this.httpRequestOutflow<
        any,
        {
          data: any;
        }
      >(`/accounts/${this.accountId2}/wallet`, {
        method: RequestMethods.GET,
      });
    } else {
      resp = await this.httpRequest<
        any,
        {
          data: any;
        }
      >(`/accounts/${this.accountId}/wallet`, {
        method: RequestMethods.GET,
      });
    }

    return {
      availableBalance: resp.data.available_balance ?? 0,
      ledgerBalance: resp.data.ledger_balance ?? 0,
    };
  }

  async getPayedExternalOutflowTransaction(params: {
    transactionId: string;
  }): Promise<any> {
    const transaction = await this.walletTxService.getRawWalletTransactionById(
      params.transactionId,
    );

    if (!transaction) {
      throw new AppInputException('Invalid transaction Id');
    }

    if (!transaction.externalRef) {
      throw new AppInputException('External Ref cannot be empty');
    }

    const payedTransactionId = transaction.externalRef;
    const resp = await this.httpRequest<
      any,
      {
        data: any;
      }
    >(`/transactions/${payedTransactionId}`, {
      method: RequestMethods.GET,
    });

    return resp.data;
  }

  // async getPayedOutflowTransaction(param: {
  //   transactionId: string;
  // }): Promise<any> {
  //   const transaction = await this.walletTxService.getRawWalletTransactionById(
  //     param.transactionId,
  //   );

  //   if (!transaction) {
  //     throw new AppInputException('Invalid transaction Id');
  //   }

  //   if (!transaction.externalRef) {
  //     throw new AppInputException('External Ref cannot be empty');
  //   }

  //   return this.payedService.getPayedExternalOutflowTransaction({
  //     payedTransactionId: transaction.externalRef,
  //   });
  // }

  private async handleInflow(payload: any): Promise<boolean> {
    const providerAccountNumber = payload.associated_account_number;
    const amount = payload.amount;

    if (isNaN(amount)) {
      throw new Error('Invalid amount');
    }

    if (isNaN(amount)) {
      throw new AppInputException('Invalid amount');
    }

    const respData = await this.walletService.handleInflow({
      providerAccountNumber,
      amount,
      memo: 'Account funded',
      payload,
    });

    if (respData.success) {
      try {
        const userAccount = await this.walletService.getUserAccountByProvider(
          providerAccountNumber,
        );

        const transactionPayload: any = {
          accountNumber: userAccount.accountNumber,
          amount: Number(amount),
          payload,
          type: 'inflow',
          reference: payload.supabaseReference,
          status: 'success',
        };

        await schoolableTransactionCallback(transactionPayload);

        await this.iposUtilService.handleNubanInflow({
          accountNumber: userAccount.accountNumber,
          amount: Number(amount),
          walletTransactionId: respData.transactionId,
          walletTransactionRef: respData.shortTxRef,
        });

        // add to activity
        // this.walletActivity.emitPayedInflowEvent(transactionPayload);
      } catch (e) {
        console.log(e);
      }
    }

    return respData.success;
  }

  private async handleOutflow(payload: any): Promise<boolean> {
    console.log(payload);
    const ref = payload.client_reference;
    const amount = payload.amount;
    const isCompleted = payload.is_completed;
    const isSuccessfull = payload.is_successful;
    const sessionId = payload.session_id;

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
        // Call schoolable callback here
        //1st:  get corresponding schoolable pay wallet by virtualAccountNumber
        // const schoolableWallet = await this.schoolableWalletRepo.findOne({
        //   where: {
        //     accountNumber: accountNumber,
        //   },
        // });

        // if (schoolableWallet) {
        //   // Call schoolable callback...
        //   await this.schoolableTransactionCallback({
        //     accountNumber: schoolableWallet.accountNumber,
        //     amount: Number(amount),
        //     payload,
        //     type: 'outflow',
        //     reference: res.reference ?? '',
        //     // reference: payload.supabaseReference,
        //     status: 'success',
        //   });
        // }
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
        });
      } catch (e) {
        console.log(e);
      }
    } else {
      // TODO: SEND FAILED V2 CALLBACK HERE
      // const schoolableWallet = await this.schoolableWalletRepo.findOne({
      //   where: {
      //     accountNumber: accountNumber,
      //   },
      // });

      // if (schoolableWallet) {
      //   // Call schoolable callback...
      //   await this.schoolableTransactionCallback({
      //     accountNumber: schoolableWallet.accountNumber,
      //     amount: Number(amount),
      //     payload,
      //     type: 'outflow',
      //     reference: res.reference ?? '',
      //     // reference: payload.supabaseReference,
      //     status: 'failed',
      //   });
      // }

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
      });
    }

    return res.success;
  }

  async initiateTransafer(params: {
    payload: InitiateExternalBankTransferRequest;
    provider: string;
  }): Promise<any> {
    if (params.provider === 'payed') {
      const resp = await this.httpRequestOutflow<
        InitiateExternalBankTransferRequest,
        InitiateExternalBankTransferResponse
      >(`/accounts/${this.accountId2}/funds-transfers`, {
        data: params.payload,
      });

      return resp;
    } else if (params.provider === 'grupp') {
      const resp = await this.gruppService.initiateExternalTransfer({
        amount: params.payload.amount,
        bankCode: params.payload.bank_code,
        accountName: params.payload.account_name,
        accountNumber: params.payload.account_number,
        remarks: params.payload.narration,
        bankName: params.payload.bank_name,
        uniqueIdentifier: params.payload.reference ?? '',
      });

      return resp;
    } else if(params.provider === 'palmpay') {
      return this.palmpayService.initiateExternalBankTransfer({
        amount: params.payload.amount,
        bankCode: params.payload.bank_code,
        accountName: params.payload.account_name,
        accountNumber: params.payload.account_number,
        transactionRef: params.payload.reference ?? '',
        memo: params.payload.narration
      });
    }
     else {
      throw new AppInputException('Invalid payout provider');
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
  ): Promise<K> {
    try {
      const resp = await axios({
        method,
        url: `${this.baseUrl}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token}`,
        },
      });

      // console.log(resp.data);

      return resp.data;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  private async httpRequestOutflow<T, K>(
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
        url: `${this.baseUrl2}${url}`,
        data,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token2}`,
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
