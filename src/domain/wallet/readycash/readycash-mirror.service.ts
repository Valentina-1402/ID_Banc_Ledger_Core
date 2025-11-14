import { Injectable, UseFilters } from '@nestjs/common';
import { customAlphabet } from 'nanoid';
import {
  AppInputException,
  BaseAppExceptionsFilter,
} from '../../../core/exceptions';
import { UserRepresentation } from '../../../core/types/models/user.representation';
import {
  ReadycashCreateWalletRequest,
  ReadycashCreateWalletResponse,
  ReadycashCreateSubWalletResponse,
  ReadycashGetBalanceResponse,
  ReadycashBankTransferRequest,
  ReadycashBankTransferResponse,
  ReadycashFundsTransferRequest,
  ReadycashFundsTransferResponse,
  ReadycashInflowWalletRequest,
  ReadycashInflowWalletResponse,
  ReadycashWalletTransactionHistoryResponse,
  ReadycashChargeWalletResponse,
  ReadycashFundWalletResponse,
} from '../../../core/types/readycash.service.types';
import { UserService } from '../../user/user.service';
import { WalletService } from '../../wallet/wallet.service';
import { PayedService } from '../wallet-providers/payed/payed.service';
import OrganizationModel from '../../../core/database/models/organization.model';
import axios from 'axios';
import { SupabaseUtil } from '../../../core/utils/supabase';
import { CreateVirtualAccountSyncResponse } from '../wallet-providers/payed/payed.types';
import { IWalletProvider } from 'src/core/types/models/wallet.representation';
// import { sequelizeFactory } from '../../../core/database/util';

@Injectable()
@UseFilters(BaseAppExceptionsFilter)
export class ReadycashInternalService {
  // private sequelize = sequelizeFactory();

  constructor(
    private readonly walletService: WalletService,
    private readonly walletProviderService: PayedService,
    private readonly userService: UserService,
  ) {}

  async createWallet(
    input: ReadycashCreateWalletRequest,
  ): Promise<ReadycashCreateWalletResponse> {
    const firstName = input.firstName;
    const lastName = input.lastName;
    const phoneNumber = input.phone;
    const currency = 'NGN'; // input.account.currencyCode;
    const email = input.email ?? this.generateRandomEmail();
    const userId = input.account.currencyCode;
    const userOwner = await this.userService.findById(userId);

    const existingUser = await this.userService.findByPhoneNumber(phoneNumber);

    let walletOwner: UserRepresentation | undefined = undefined;

    if (!existingUser && !userOwner) {
      const newUser = await this.userService.createUser({
        phoneNumber: phoneNumber,
        firstName,
        lastName,
        emailAddress: email,
        password: 'password',
      });

      if (!newUser) {
        throw new AppInputException('Unable to create User');
      }
      walletOwner = newUser;
    } else if (existingUser) {
      walletOwner = existingUser;
    } else if (userOwner) {
      walletOwner = userOwner;
    }

    const organization = await this.getSchoolableOrganization();

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: walletOwner?.id ?? '',
      accountName: `${firstName} ${lastName}`.trim(),
      currency,
      organizationId: organization.id,
    });

    // const virtualAccount =
    //   await this.walletProviderService.linkVirtualAccountSync({
    //     accountName: `${firstName} ${lastName}`.trim(),
    //     accountNumber: wallet.accountNumber,
    //   });
    // console.log('Virtual AccountNumber:', virtualAccount.account_number);

    return {
      // accountNumber: virtualAccount.account_number,
      accountNumber: wallet.accountNumber,
      activatedOn: new Date().getTime(),
      active: true,
      alias: `${firstName} ${lastName}`.trim(),
      authToken: new Date().getTime(),
      createdOn: new Date().getTime(),
      currency,
      owner: {
        productName: `${firstName} ${lastName}`.trim(),
      },
    };
  }

  async createSubWallet(input: {
    alias?: string;
    currencyCode: string;
    phoneNumber: string;
  }): Promise<ReadycashCreateSubWalletResponse> {
    const existingUser = await this.userService.findByPhoneNumber(
      input.phoneNumber,
    );
    const userId = input.currencyCode;
    const userOwner = await this.userService.findById(userId);

    let walletOwner: UserRepresentation | undefined = undefined;

    const names = input.alias ?? '';
    const splittedNames = names.split(' ');

    if (!existingUser && !userOwner) {
      const newUser = await this.userService.createUser({
        phoneNumber: input.phoneNumber,
        firstName: `${splittedNames[0] ?? ''}`,
        lastName: `${splittedNames[1] ?? ''}`,
        // emailAddress: this.generateRandomEmail(),
        password: 'password',
      });

      if (!newUser) {
        throw new AppInputException('Unable to create User');
      }
      walletOwner = newUser;
    } else if (existingUser) {
      walletOwner = existingUser;
    } else {
      walletOwner = userOwner;
    }

    const organization = await this.getSchoolableOrganization();

    const wallet = await this.walletService.createNubanOrInternalWalletOnDev({
      ownerId: walletOwner?.id ?? '',
      accountName: `${input.alias ?? ''}`.trim(),
      currency: 'NGN',
      organizationId: organization.id,
    });

    // const virtualAccount =
    //   await this.walletProviderService.linkVirtualAccountSync({
    //     accountName: `${input.alias ?? ''}`.trim(),
    //     accountNumber: wallet.accountNumber,
    //   });
    // console.log('Virtual Account Number:', virtualAccount.account_number);

    return {
      // accountNumber: virtualAccount.account_number,
      accountNumber: wallet.accountNumber,
      activatedOn: new Date().getTime(),
      active: true,
      alias: `${input.alias ?? ''}`.trim(),
      authToken: new Date().getTime(),
      createdOn: new Date().getTime(),
      currency: input.currencyCode,
      owner: {
        productName: `${input.alias ?? ''}`.trim(),
      },
    };
  }

  async checkBalance(
    accountNumber: string,
  ): Promise<ReadycashGetBalanceResponse> {
    const wallet = await this.walletService.getUserAccount(accountNumber);

    return {
      availableBalance: Number(wallet.balance),
      ledgerBalance: Number(wallet.balance),
      unclearedEffects: 0,
      accountNumber: accountNumber,
      alias: wallet.accountName ?? '',
      asAt: new Date().getTime(),
    };
  }

  async externalBankTransfer(
    input: ReadycashBankTransferRequest,
  ): Promise<ReadycashBankTransferResponse> {
    let withdrawn = false;
    try {
      const resp =
        await this.walletProviderService.initiateExternalBankTransfer({
          amount: input.amount,
          toExternalAccountNumber: input.toAccountNumber,
          fromWalletAccountNumber: input.fromAccountNumber,
          accountName: input.toAccountName,
          bankCode: input.destinationBankCode,
          bankName: input.bankName ?? '',
          memo: input.memo,
          clientRef: input.reference,
        });
      console.log(resp);
      withdrawn = true;
    } catch (e) {
      console.log(e);
    }

    // const withdrawn = await this.walletService.fundWithdrawalWithPool({
    //   accountNumber: input.fromAccountNumber,
    //   amount: input.amount,
    //   memo: 'External Bank Transfer Withdrawal',
    // });

    const wallet = await this.walletService.getUserAccount(
      input.fromAccountNumber,
    );

    return {
      availableBalance: wallet.balance,
      bvn: '0000000000',
      code: withdrawn ? '0000' : '0051',
      desc: `Transfer from ${input.fromAccountNumber} to ${input.toAccountNumber} (${input.toAccountName})`,
      extendedMsg: `Transfer from ${input.fromAccountNumber} to ${input.toAccountNumber} (${input.toAccountName})`,
      extra: '',
      ledgerBalance: wallet.balance,
      narration: `Transfer from ${input.fromAccountNumber} to ${input.toAccountNumber} (${input.toAccountName})`,
      retref: '',
      stan: '',
      statement: '',
      status: '',
      transDatetime: '',
      voucher: '',
    };
  }

  async walletToWalletTransfer(
    input: ReadycashFundsTransferRequest,
  ): Promise<ReadycashFundsTransferResponse> {
    // const toWallet = await this.walletService.getUserAccountByProvider(
    //   input.toAccountNumber,
    // );
    // const fromWallet = await this.walletService.getUserAccountByProvider(
    //   input.fromAccountNumber,
    // );

    const toWallet = await this.walletService.getUserAccount(
      input.toAccountNumber,
    );
    const fromWallet = await this.walletService.getUserAccount(
      input.fromAccountNumber,
    );

    const isSuccessfull = await this.walletService.walletToWalletTransfer({
      toAccountNumber: toWallet.accountNumber,
      fromAccountNumber: fromWallet.accountNumber,
      amount: input.amount,
      memo: input.memo,
      ownerId: fromWallet.ownerId,
      clientRef: input.transactionRef,
    });

    return {
      bvn: '000000000000',
      code: isSuccessfull ? '0000' : '0012',
      desc: `Wallet to wallet transfer of N${input.amount} from ${input.fromAccountNumber} to ${input.toAccountNumber}`,
      extra: `Wallet to wallet transfer of N${input.amount} from ${input.fromAccountNumber} to ${input.toAccountNumber}`,
      pin: '1234',
      retRef: '',
      stan: '',
      transdatetime: new Date().toString(),
      voucher: '',
    };
  }

  async fundWallet(
    params: ReadycashInflowWalletRequest,
  ): Promise<ReadycashInflowWalletResponse> {
    // const success = await this.walletService.fundWalletWithPool({
    //   accountNumber: params.accountNumber,
    //   amount: params.amount,
    //   memo: params.memo ?? 'Readycash inflow',
    //   externalRef: params.reference,
    // });
    console.log(params);
    const success = false;

    return {
      code: success ? '0000' : '01012',
      baseAccountDetail: await this.walletProviderService.getBaseWallet(),
    };
  }

  async readycashFundWalletMirror(params: {
    accountNumber: string;
    amount: number;
    memo: string;
    reference: string;
  }): Promise<ReadycashFundWalletResponse> {
    const internalWallet = await this.walletService.getUserAccountByTag(
      'schoolable_internal',
    );

    if (!internalWallet) {
      throw new AppInputException('Schoolable internal wallet not found!!!');
    }

    const wallet = await this.walletService.getUserAccount(
      params.accountNumber,
    );

    const resp = await this.walletService.walletToWalletTransfer({
      fromAccountNumber: internalWallet.accountNumber,
      toAccountNumber: wallet.accountNumber,
      amount: params.amount,
      memo: params.memo,
      clientRef: params.reference,
    });

    if (resp.successful) {
      return {
        bvn: '',
        code: '0000',
        desc: '',
        extra: '',
        pin: '',
        retRef: resp.txRef,
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    } else {
      return {
        bvn: '',
        code: '0054',
        desc: '',
        extra: '',
        pin: '',
        retRef: resp.txRef,
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    }
  }

  async readycashChargeWalletMirror(params: {
    accountNumber: string;
    amount: number;
    memo: string;
    reference: string;
  }): Promise<ReadycashChargeWalletResponse> {
    const internalWallet = await this.walletService.getUserAccountByTag(
      'schoolable_internal',
    );

    if (!internalWallet) {
      throw new AppInputException('Schoolable internal wallet not found!!!');
    }

    const wallet = await this.walletService.getUserAccount(
      params.accountNumber,
    );

    const resp = await this.walletService.walletToWalletTransfer({
      fromAccountNumber: wallet.accountNumber,
      toAccountNumber: internalWallet.accountNumber,
      amount: params.amount,
      memo: params.memo,
      clientRef: params.reference,
    });

    if (resp.successful) {
      return {
        bvn: '',
        code: '0000',
        desc: '',
        extra: '',
        pin: '',
        retRef: resp.txRef,
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    } else {
      return {
        bvn: '',
        code: '0054',
        desc: '',
        extra: '',
        pin: '',
        retRef: resp.txRef,
        stan: '',
        transdatetime: new Date().toString(),
        voucher: '',
      };
    }
  }

  async linkWalletAndFund(params: {
    accountNumber: string;
    prevBalance: number;
  }): Promise<boolean> {
    const baseUrl = SupabaseUtil.getFunctionBaseUrl('virtual-account');
    const resp = await axios({
      method: 'get',
      url: `${baseUrl}/raw/${params.accountNumber}`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.SUPABASE_KEY}`,
      },
    });

    console.log(resp.data.data);

    const accountList = <CreateVirtualAccountSyncResponse[]>resp.data.data;

    if (!accountList[0]) {
      return false;
    }

    const vAccount = accountList[0];
    const organization = await this.getSchoolableOrganization();
    const migrated =
      await this.walletProviderService.linkExistingWalletProvider(
        vAccount,
        organization.id,
      );

    if (migrated) {
      if (params.prevBalance > 0) {
        const funded = await this.walletService.fundWallet({
          amount: params.prevBalance,
          accountNumber: params.accountNumber,
          memo: 'Genesis Balance',
        });
        return funded;
      }

      return true;
    }

    return false;
  }

  async listLedgerTransactionByAccount(params: {
    accountNumber: string;
    pageNumber: number;
    pageSize: number;
  }): Promise<ReadycashWalletTransactionHistoryResponse> {
    const resp = await this.walletService.listWalletTransactionsByAccount({
      accountNumber: params.accountNumber,
      queryFilter: {
        page: params.pageNumber,
        limit: params.pageSize,
      },
    });

    return {
      page: resp.page,
      total: resp.total,
      data: resp.data,
      success: true,
    };
  }

  async listLedgerTransaction(params: {
    pageNumber: number;
    pageSize: number;
  }): Promise<ReadycashWalletTransactionHistoryResponse> {
    const resp = await this.walletService.listLedgerTransactions(
      {
        page: params.pageNumber,
        limit: params.pageSize,
      },
      {},
    );

    return {
      page: resp.page,
      total: resp.total,
      data: resp.data,
      success: true,
    };
  }

  async getVirtualAccounts(params: {
    accountNumber: string;
  }): Promise<IWalletProvider[]> {
    const vAcctounts = await this.walletService.listAccountProviders(params);
    return vAcctounts;
  }

  generateRandomEmail(): string {
    const nanoid = customAlphabet('1234567890abcdef', 10);
    const emailId = nanoid();

    return `email_${emailId}@domain.com`;
  }

  async getSchoolableOrganization(): Promise<{
    id: string;
    name: string;
  }> {
    const organizations = await OrganizationModel.findAll({
      limit: 1,
    });

    if (!organizations[0]) {
      throw new AppInputException('Failed to fetch organization!!!');
    }

    return {
      id: organizations[0].dataValues.id,
      name: organizations[0].dataValues.name,
    };
  }

  async getExternalAccountName(params: {
    accountNumber: string;
    bankCode: string;
  }): Promise<{ account_name: string }> {
    const res = await this.walletProviderService.resolveAccountName(params);
    return res;
  }
}
