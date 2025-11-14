import { Inject, Injectable, Logger, UseFilters } from '@nestjs/common';
import { READYCASH_API_CLIENT_DI_TOKEN } from '../../../core/constants';
import {
  AppException,
  AppInputException,
  BaseAppExceptionsFilter,
} from '../../../core/exceptions';
import { HttpClientService } from '../../../core/http/http-client.service';
// import * as _ from 'lodash';
import {
  ReadycashActivateWalletRequest,
  ReadycashActivateWalletResponse,
  ReadycashChargeWalletRequest,
  ReadycashChargeWalletResponse,
  ReadycashGetBalanceResponse,
} from '../../../core/types/readycash.service.types';
import { SupabaseClient, createClient } from '@supabase/supabase-js';
import { Client } from 'pg';
import axios, { AxiosError } from 'axios';

@Injectable()
@UseFilters(BaseAppExceptionsFilter)
export class MigrationService {
  private readonly logger = new Logger();
  private supabaseClient: SupabaseClient;

  private readonly pgClient: Client;
  private isConnected = false;

  private readonly pgClient2: Client;
  private isConnected2 = false;

  private readonly pgClient3: Client;
  private isConnected3 = false;

  private readonly pgClient4: Client;
  private isConnected4 = false;

  private readonly pgClient5: Client;
  private isConnected5 = false;

  constructor(
    @Inject(READYCASH_API_CLIENT_DI_TOKEN)
    private readonly apiClient: HttpClientService,
  ) {
    this.supabaseClient = createClient(
      <string>process.env['SUPABASE_URL'],
      <string>process.env['SUPABASE_KEY'],
    );

    this.pgClient = new Client({
      connectionString: process.env.SCHOOLABLE_V2_DATABASE_URL,
    });

    this.pgClient2 = new Client({
      connectionString: process.env.SCHOOLABLE_V2_FAILED_LOG_DATABASE_URL,
    });

    this.pgClient3 = new Client({
      connectionString: process.env.SCHOOLABLE_V2_CORE_DATABASE_URL,
    });

    this.pgClient4 = new Client({
      connectionString: process.env.DATABASE_URL,
    });

    this.pgClient5 = new Client({
      connectionString: process.env.V2_SUPABASE_DATABASE_URL,
    });
  }

  async activateWallet(params: {
    accountNumber: string;
    otp: string;
  }): Promise<ReadycashActivateWalletResponse> {
    try {
      const res = await this.apiClient.post<
        ReadycashActivateWalletResponse,
        ReadycashActivateWalletRequest
      >('api/provider/wallets/activate', {
        accountNumber: params.accountNumber,
        otp: params.otp,
      });

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const axiosErr = <AxiosError<Record<string, string>>>e;

        if (axiosErr.response?.data.message === 'OTP invalid or expired') {
          throw new AppInputException('Invalid or expired OTP!');
        }
      }

      throw new AppException(<Error>e);
    }
  }

  async getBalance(params: {
    accountNumber: string;
    walletId: string;
    v2Wallet: any;
  }): Promise<{
    balance: number;
    isBlocked: boolean;
  }> {
    // let result: ReadycashGetBalanceResponse;
    try {
      // activate wallet
      // await this.activateWallet({
      //   accountNumber: params.accountNumber,
      //   otp: '1234',
      // });

      const res = await this.apiClient.get<ReadycashGetBalanceResponse>(
        `api/provider/wallets/${params.accountNumber}/balance`,
      );

      this.logger.debug(res.data);

      // TODO: fetch all INTERNAL SUCCESS virtual account inflow on supabase
      // const virtualAccountInflows =
      //   await this.fetchSchoolableV2VirtualAccountInflows({
      //     walletId: params.walletId,
      //   });

      // console.log('Number of vertual inflows:', virtualAccountInflows.length);

      const balance = res.data.availableBalance;

      // for (const vInflow of virtualAccountInflows) {
      //   const amount = <number>vInflow.amount;

      //   balance = balance + amount / 100;
      // }

      //   result = res.data;
      return {
        balance,
        isBlocked: false,
      };
    } catch (e) {
      throw new AppException(<Error>e);
      // TODO: fetch the balance for V2
      // const balance = Number(params.v2Wallet.balance) / 100;
      // return {
      //   isBlocked: true,
      //   balance,
      // };
    }

    // return result;
  }

  async chargeWallet(params: {
    accountNumber: string;
    amount: number;
    memo: string;
    reference: string;
  }): Promise<ReadycashChargeWalletResponse> {
    try {
      const res = await this.apiClient.post<
        ReadycashChargeWalletResponse,
        ReadycashChargeWalletRequest
      >('api/provider/wallets/transactions/charge', {
        amount: params.amount,
        fromAccountNumber: params.accountNumber,
        memo: params.memo,
        transactionRef: params.reference,
      });

      this.logger.debug(res.data);

      return res.data;
    } catch (e) {
      throw new AppException(<Error>e);
    }
  }

  async listVirtualAccounts(params: { accountNumber: string }): Promise<
    {
      bankCode?: string;
      bankName?: string;
      createdAt?: string;
      provider: string;
      providerAccountNumber: string;
      payload: any;
    }[]
  > {
    const { data, error } = await this.supabaseClient
      .from('virtual_accounts')
      .select('*')
      .ilike('account_number', '%' + params.accountNumber + '%');

    if (error) {
      throw new AppInputException('Unable to retrieve virtual accounts');
    }

    return data.map((d) => {
      return {
        bankCode: d.provider_bank_code,
        bankName: d.provider_bank_name,
        createdAt: d.created_at,
        provider: d.provider,
        providerAccountNumber: d.provider_account_number,
        payload: d.provider_meta_data,
      };
    });
  }

  async getVirtualAccount(params: { virtualAccountNumber: string }): Promise<{
    accountNumber: string;
    bankCode?: string;
    bankName?: string;
    createdAt?: string;
    provider: string;
  }> {
    const { data, error } = await this.supabaseClient
      .from('virtual_accounts')
      .select('*')
      .eq('provider_account_number', params.virtualAccountNumber);

    if (error) {
      throw new AppInputException('Unable to retrieve virtual accounts');
    }

    if (!data[0]) {
      throw new AppInputException('virtual account not found');
    }

    let accountNumber = <string>data[0].account_number;

    if (accountNumber.includes('')) {
      accountNumber = accountNumber.split('_')[1] ?? '';
    }

    return {
      accountNumber,
      bankCode: data[0].provider_bank_code,
      bankName: data[0].provider_bank_name,
      createdAt: data[0].created_at,
      provider: data[0].provider,
    };
  }

  async addManualDebit(params: {
    payload: any;
    accountNumber: string;
    amount: number;
  }): Promise<{
    status: string;
    message?: string;
  }> {
    const { data, error } = await this.supabaseClient
      .from('temp_little_wallets')
      .select('*')
      .eq('account_number', params.accountNumber);

    if (error) {
      throw new Error('Unable to retrieve temporary account');
    }

    if (!data[0]) {
      return {
        status: 'not_found',
      };
    }

    let balance = Number(data[0].balance);
    const transactions = <
      {
        amount: number;
        manualDebit: any;
      }[]
    >data[0].transactions;

    balance = balance - params.amount;
    transactions.push({
      amount: params.amount,
      manualDebit: params.payload,
    });

    const { data: selectedData, error: updateError } = await this.supabaseClient
      .from('temp_little_wallets')
      .update({ balance, transactions })
      .eq('account_number', params.accountNumber)
      .select();

    if (updateError) {
      return {
        message: updateError.message,
        status: 'update_failed',
      };
    }

    if (!selectedData[0]) {
      return {
        status: 'update_select_failed',
      };
    }

    return {
      status: 'success',
    };
  }

  async createTempWalletAndAddManualDebit(params: {
    accountNumber: string;
    amount: number;
    prevBalance: number;
    payload: any;
  }): Promise<{
    message?: string;
    status: string;
  }> {
    const balance = params.prevBalance - params.amount;
    const { error } = await this.supabaseClient
      .from('temp_little_wallets')
      .insert([
        {
          account_number: params.accountNumber,
          balance,
          transactions: [
            {
              amount: params.amount,
              manualDebit: params.payload,
            },
          ],
        },
      ]);

    if (error) {
      return {
        message: error.message,
        status: 'create_error',
      };
    }

    return {
      status: 'success',
    };
  }

  async listTempLittleWallets(params: { pageNumber: number }): Promise<
    {
      balance: number;
      accountNumber: string;
      payload: any;
    }[]
  > {
    const order = 'ASC';
    const pageSize = 100;
    const sql = `SELECT * FROM temp_little_wallets WHERE 1 = 1 ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    }`;

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      console.log('Fetched', rows.length);

      return rows.map((d) => {
        return {
          accountNumber: <string>d.account_number,
          balance: <number>d.balance,
          payload: d,
        };
      });
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2Wallets(params: {
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const pageSize = 100;
    const order = 'ASC';
    // const sql = `SELECT * FROM wallets WHERE 1 = 1 ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
    //   (params.pageNumber - 1) * pageSize
    // } `;
    const sql = `SELECT * FROM wallets WHERE designation <> '7' ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    } `;

    try {
      const res = await this.pgClient.query(sql);
      console.log(res.rows[0]);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }

    // const pageSize = 100;
    // const order = 'ASC';
    // const sql = `SELECT * FROM failed_logs WHERE reason = 'organization_not_found' or reason = 'organization_member_not_found' ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
    //   (params.pageNumber - 1) * pageSize
    // } `;

    // try {
    //   const res = await this.pgClient2.query(sql);

    //   console.log(res.rows[0]);
    //   const rows = (<Record<string, unknown>[]>res.rows).map(
    //     (r) => <Record<string, unknown>>r.db_payload,
    //   );

    //   return rows;
    // } catch (e) {
    //   console.log('Postgres error', e);

    //   throw e;
    // }
  }

  async fetchSchoolableV2TransactionLimits(params: {
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const pageSize = 100;
    const order = 'ASC';
    const sql = `SELECT * FROM transaction_limits WHERE 1 = 1 ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    } `;

    try {
      const res = await this.pgClient.query(sql);
      console.log(res.rows[0]);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2VirtualAccountInflows(params: {
    walletId: string;
  }): Promise<Record<string, unknown>[]> {
    const order = 'ASC';
    const sql = `SELECT * FROM wallet_transactions WHERE inflow_wallets_id = '${params.walletId}' and type = '35' and status = '5' ORDER BY created_at ${order}`;

    // if (!this.isConnected) {
    //   await this.pgClient.connect();
    //   this.isConnected = true;
    // }

    try {
      const res = await this.pgClient.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2VirtualAccountInflows2(params: {
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const order = 'ASC';
    const pageSize = 100;
    const sql = `SELECT * FROM wallet_transactions WHERE type = '35' and status = '5' ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    }`;

    // if (!this.isConnected) {
    //   await this.pgClient.connect();
    //   this.isConnected = true;
    // }

    try {
      const res = await this.pgClient.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2Cards(params: {
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const pageSize = 100;
    const order = 'ASC';
    const sql = `SELECT * FROM cards WHERE scheme = '4' ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    } `;

    // if (!this.isConnected) {
    //   await this.pgClient.connect();
    //   this.isConnected = true;
    // }

    try {
      const res = await this.pgClient.query(sql);
      console.log(res.rows[0]);
      const rows = <Record<string, unknown>[]>res.rows;

      // fetch org members here;
      const cardOrgMemberMap = new Map<string, Record<string, unknown>>();
      const userIdList: string[] = [];

      for (const r of rows) {
        const userId = <string>r.user_id;
        const walletId = <string>r.wallets_id;

        if (userId && walletId) {
          cardOrgMemberMap.set(userId, r);
          userIdList.push(userId);
        }
      }
      const orgMembers = await this.fetchSchoolableV2OrgMembersByUsersId({
        userIdList,
      });

      const validCards: Record<string, unknown>[] = [];
      const checkMap = new Map<string, Record<string, unknown>>();

      for (const orgMember of orgMembers) {
        const card = cardOrgMemberMap.get(<string>orgMember.users_id);
        const cardExists = checkMap.get(<string>card?.id);

        if (card && !cardExists) {
          card.organization_id = orgMember.organizations_id;
          validCards.push(card);
          checkMap.set(<string>card.id, card);
        }
      }

      return validCards;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2OrgMemberByUserId(params: {
    userId: string;
  }): Promise<Record<string, unknown> | undefined> {
    const sql = `SELECT * FROM organization_memberships WHERE users_id = '${params.userId}'`;

    if (!this.isConnected3) {
      await this.pgClient3.connect();
      this.isConnected = true;
    }

    try {
      const res = await this.pgClient3.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows[0];
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2OrgMembersByUsersId(params: {
    userIdList: string[];
  }): Promise<Record<string, unknown>[]> {
    if (!params.userIdList.length) return [];

    let sqlList = '(';

    for (let i = 0; i < params.userIdList.length; i++) {
      sqlList += `$${i + 1}`;

      if (i < params.userIdList.length - 1) {
        sqlList += ',';
      }
    }

    sqlList += ')';

    const sql = `SELECT * FROM organization_memberships WHERE users_id in ${sqlList}`;

    // if (!this.isConnected3) {
    //   await this.pgClient3.connect();
    //   this.isConnected3 = true;
    // }

    try {
      const res = await this.pgClient3.query(sql, params.userIdList);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchV3OrgMembersByRole(params: {
    roleList: string[];
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const pageSize = 100;
    const order = 'ASC';

    if (!params.roleList.length) return [];

    let sqlList = '(';

    for (let i = 0; i < params.roleList.length; i++) {
      sqlList += `$${i + 1}`;

      if (i < params.roleList.length - 1) {
        sqlList += ',';
      }
    }

    sqlList += ')';

    const sql = `SELECT * FROM organization_members WHERE legacy_role in ${sqlList} ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    } `;

    // if (!this.isConnected4) {
    //   await this.pgClient4.connect();
    //   this.isConnected4 = true;
    // }

    try {
      const res = await this.pgClient4.query(sql, params.roleList);
      const rows = <Record<string, unknown>[]>res.rows;

      console.log('Number parents fetched:', rows.length);
      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchSchoolableV2Terminals(params: {
    pageNumber: number;
  }): Promise<Record<string, unknown>[]> {
    const pageSize = 50;
    const order = 'ASC';
    const sql = `SELECT * FROM epos_terminals WHERE 1 = 1 ORDER BY created_at ${order} LIMIT ${pageSize} OFFSET ${
      (params.pageNumber - 1) * pageSize
    } `;

    // if (!this.isConnected) {
    //   await this.pgClient.connect();
    //   this.isConnected = true;
    // }

    try {
      const res = await this.pgClient.query(sql);
      console.log(res.rows[0]);
      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async fetchWalletOwnerId(
    v2Wallet: Record<string, unknown>,
  ): Promise<string | undefined> {
    const walletDesignation = <number>v2Wallet.designation;
    const walletId = <string>v2Wallet.id;

    if (walletDesignation === 6) {
      // savings wallet
      // fetch from supabase savings info

      const { data, error } = await this.supabaseClient
        .from('savings_info')
        .select('*')
        .eq('wallet_id', walletId);

      if (error) {
        throw new AppInputException('Unable to retrieve virtual accounts');
      }

      if (data[0]) {
        return data[0].child_id;
      }
    } else if (walletDesignation === 7) {
      // card wallet - fetch from cards table

      const sql = `SELECT * FROM cards WHERE scheme = '4' and wallets_id = '${walletId}'`;
      const res = await this.pgClient.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      if (rows[0]) {
        return <string>rows[0].user_id;
      }
    }
  }

  async logFailedMigration(params: {
    dbPayload: any;
    payloadId: string;
    type: string;
    reason: string;
  }): Promise<Record<string, unknown>[]> {
    // if (!this.isConnected2) {
    //   await this.pgClient2.connect();
    //   this.isConnected2 = true;
    // }

    try {
      const sql =
        'INSERT INTO failed_logs(db_payload, payload_id, type, reason) VALUES($1, $2, $3, $4) RETURNING *';
      const values = [
        params.dbPayload,
        params.payloadId,
        params.type,
        params.reason,
      ];

      const res = await this.pgClient2.query(sql, values);

      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async updatePendingBalance(params: {
    accountNumber: string;
    amount: number;
  }): Promise<boolean> {
    const sql = `SELECT * FROM temp_little_wallets WHERE account_number = '${params.accountNumber}' and balance_updated = 'false'`;

    if (!this.isConnected5) {
      await this.pgClient5.connect();
      this.isConnected5 = true;
    }

    try {
      const res = await this.pgClient5.query(sql);
      const rows = <Record<string, unknown>[]>res.rows;

      console.log('Fetched', rows.length);

      if (rows[0]) {
        const prevBalance = Number(rows[0].balance);
        const newBalance = params.amount + prevBalance;

        const sql2 = `UPDATE temp_little_wallets SET balance = '${newBalance}', balance_updated = 'true' WHERE account_number = '${params.accountNumber}'`;
        await this.pgClient5.query(sql2);
      }

      return true;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async logChargedWallet(params: {
    accountNumber: string;
    amount: number;
    reference: string;
  }): Promise<Record<string, unknown>[]> {
    try {
      const sql =
        'INSERT INTO temp_charged_wallets(account_number, amount, reference) VALUES($1, $2, $3) RETURNING *';
      const values = [params.accountNumber, params.amount, params.reference];

      const res = await this.pgClient5.query(sql, values);

      const rows = <Record<string, unknown>[]>res.rows;

      return rows;
    } catch (e) {
      console.log('Postgres error', e);

      throw e;
    }
  }

  async connectDb(): Promise<void> {
    if (!this.isConnected) {
      await this.pgClient.connect();
      this.isConnected = true;
    }

    if (!this.isConnected2) {
      await this.pgClient2.connect();
      this.isConnected2 = true;
    }

    if (!this.isConnected3) {
      await this.pgClient3.connect();
      this.isConnected3 = true;
    }

    if (!this.isConnected4) {
      await this.pgClient4.connect();
      this.isConnected4 = true;
    }

    if (!this.isConnected5) {
      await this.pgClient5.connect();
      this.isConnected5 = true;
    }
  }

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
