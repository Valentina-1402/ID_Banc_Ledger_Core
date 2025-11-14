import { Inject, Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import {
  CreateVirtualAccountAsyncResponse,
  CreateVirtualAccountSyncResponse,
  InitiateExternalBankTransferResponse,
  ListBanksResponse,
  PayedEventPayload,
  ResolveAccountNameRequest,
  ResolveAccountNameResponse,
  CreateVirtualAccountSyncRequest,
  CreateVirtualAccountAsyncRequest,
} from './payed.types';
import { AppInputException } from 'src/core/exceptions';
import { WalletService } from '../../wallet.service';
import { WalletProvider } from 'src/core/types/enums';
import { WalletTransactionService } from '../../wallet-transaction/wallet-transaction.service';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
// import { v4 as uuidv4 } from 'uuid';

enum RequestMethods {
  POST = 'POST',
  GET = 'GET',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Injectable()
export class ConePayedService {
  private readonly logger: Logger = new Logger(ConePayedService.name);
  constructor(
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
  ) {
    this.baseUrl = process.env.CONE_PAYED_PROVIDER_URL as string;
    this.token = process.env.CONE_PAYED_PROVIDER_TOKEN as string;
    this.accountId = process.env.CONE_PAYED_PROVIDER_ACCOUNT_ID as string;
  }
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly accountId: string;

  async createVirtualAccountAsync(
    payload: CreateVirtualAccountAsyncRequest,
  ): Promise<CreateVirtualAccountAsyncResponse> {
    this.logger.debug(payload);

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
    this.logger.debug(payload);

    const resp = await this.httpRequest<
      CreateVirtualAccountSyncRequest,
      CreateVirtualAccountSyncResponse
    >(`/accounts/${this.accountId}/reserved-nubans`, {
      data: payload,
    });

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
        console.log('INFLOW PAYLOAD:', payload);
        try {
          success = await this.handleInflow(payload.data);

          if (!success) {
            throw new AppInputException('Unable to fund account');
          }
        } catch (e) {
          console.log(e);
          throw e;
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
        this.logger.debug(payload);
        throw new AppInputException('Invalid Event type');
    }
  }

  async linkVirtualAccountSync(params: {
    accountNumber: string;
    accountName: string;
  }): Promise<CreateVirtualAccountSyncResponse | undefined> {
    const accountNum = params.accountNumber;
    const wallet = await this.walletService.getUserAccount(accountNum);
    const user = await this.userRepository.findOne({
      where: {
        id: wallet.ownerId,
      },
    });

    if (!user) {
      throw new AppInputException('Invalid Account owner!!!');
    }

    try {
      const resp = await this.createVirtualAccountSync({
        account_name: params.accountName,
        reference: accountNum,
        provider: 'sterling',
      });

      await this.linkWalletProviderSync(resp);
      return resp;
    } catch (e) {
      console.log(e);
    }
  }

  async initialExternalBankTransfer(params: {
    amount: number;
    fromWalletAccountNumber: string;
    toExternalAccountNumber: string;
    accountName: string;
    bankName: string;
    bankCode: string;
    memo?: string;
    organizationId?: string;
    ownerId?: string;
    loggedInOrgId: string;
    loggedInUserId: string;
    yourTnxRef?: string;
    isApi: boolean;
  }): Promise<InitiateExternalBankTransferResponse> {
    this.logger.debug(params);

    throw new AppInputException('Unimpplemented functionality');
  }

  async resolveAccountName(payload: {
    accountNumber: string;
    bankCode: string;
  }): Promise<ResolveAccountNameResponse> {
    const resp = await this.httpRequest<
      ResolveAccountNameRequest,
      ResolveAccountNameResponse
    >(`/banks/resolve-account`, {
      data: {
        account_number: payload.accountNumber,
        bank_code: payload.bankCode,
      },
    });

    return resp;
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
    let accountNumber = payload.customer_reference;

    if (!accountNumber) {
      throw new AppInputException('Invalid customer Reference');
    }

    accountNumber = accountNumber as string;

    this.logger.debug('account Number:', accountNumber);

    const providerAccountNumber = payload.account_number;
    const bankName = payload.bank_name;
    const bankCode = payload.bank_code;
    const metaData = payload;

    await this.walletService.linkProviderToAccount({
      accountNumber: accountNumber,
      providerAccountNumber,
      provider: WalletProvider.CONE,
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

    this.logger.debug('account Number:', accountNumber);

    const providerAccountNumber = payload.account_number;
    const bankName = payload.bank_name;
    const bankCode = payload.bank_code;
    const providerAccountName = payload.account_name;
    const metaData = payload;

    await this.walletService.linkProviderToAccount({
      accountNumber: accountNumber,
      providerAccountNumber,
      provider: WalletProvider.CONE,
      providerAccountName,
      providerBankName: bankName,
      providerBankCode: bankCode,
      metaData,
    });

    return true;
  }

  private async handleInflow(payload: any): Promise<boolean> {
    const providerAccountNumber = payload.associated_account_number;
    const amount = payload.amount;

    if (isNaN(amount)) {
      throw new Error('Invalid amount');
    }

    if (isNaN(amount)) {
      throw new AppInputException('Invalid amount');
    }

    const resp = await this.walletService.handleInflow({
      providerAccountNumber,
      amount,
      memo: 'Account funded',
      payload,
    });

    return resp.success;
  }

  async handleOutflowTest(payload: any): Promise<boolean> {
    return this.handleOutflow(payload);
  }

  private async handleOutflow(payload: any): Promise<boolean> {
    this.logger.debug(payload);
    const ref = payload.client_reference;
    const amount = payload.amount;
    const isCompleted = payload.is_completed;
    const isSuccessfull = payload.is_successful;
    const sessionId = payload.session_id;
    // const fee = <number>payload.fee;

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

    console.log({
      accountNumber,
      txRef,
      callBackStatus,
      sessionId,
    });

    return false;

    // return this.walletService.handleOutflow({
    //   accountNumber,
    //   amount,
    //   txRef,
    //   callbackStatus: callBackStatus,
    //   isCallbackHandler: true,
    //   sessionId,
    // });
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

      // this.logger.debug(resp.data);

      return resp.data;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
