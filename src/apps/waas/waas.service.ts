import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { AppInputException } from 'src/core/exceptions';
import { schoolableTransactionCallback } from 'src/core/http/http-client.service';
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from 'src/core/types/enums';
import { UpdateWalletTransactionStatusDto } from 'src/domain/admin/wallet/dto';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { IAccount, TransactionResponse } from 'src/domain/ledger/interfaces';
import { LedgerService } from 'src/domain/ledger/ledger.service';
import { TransactionService } from 'src/domain/ledger/transaction/transaction.service';
import { OrganizationService } from 'src/domain/organization/organization.service';
import { UserService } from 'src/domain/user/user.service';
import { ConePayedService } from 'src/domain/wallet/wallet-providers/payed/cone-payed.service';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import {
  CreateVirtualAccountSyncResponse,
  InitiateExternalBankTransferRequest,
  InitiateExternalBankTransferResponse,
} from 'src/domain/wallet/wallet-providers/payed/payed.types';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { TransactionInput } from 'src/ledger-queue/queue.types';
import {
  WaasAppAggregateWalletBalanceQueryDto,
  WaasAppAggregateWalletBalanceQueryResponseDto,
} from './ledger.dto';
import { APP_LABELS } from 'src/core/types/apps';
import { V2_BANK_MAP } from './bank-list';
import { VirtualWalletBalanceRepository } from 'src/core/database/repositories/virtual-wallet-balance.repo';
import { KycProfileService } from 'src/domain/wallet/wallet-kyc/kyc-profile/kyc-profile.service';

@Injectable()
export class WaasService {
  constructor(
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepo: OrganizationRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepo: UserRepository,
    @Inject(APP_REPOSITORIES.VIRTUAL_WALLET_BALANCE)
    private readonly virtualWalletBalanceRepo: VirtualWalletBalanceRepository,
    private readonly walletService: WalletService,
    private readonly conePayedService: ConePayedService,
    private readonly idbankPayedService: PayedService,
    private readonly organizationService: OrganizationService,
    private readonly userService: UserService,
    private readonly ledgerService: LedgerService,
    private readonly accountService: AccountService,
    private readonly ledgerTransactionService: TransactionService,
    private readonly walletTxService: WalletTransactionService,
    private kycProfileService: KycProfileService,
  ) {}

  async createWallet(params: {
    ownerId: string;
    accountName: string;
    currency: string;
    organizationId: string;
    organizationOwnerId: string;
    kyc: {
      bvn?: string;
      nin?: string;
      firstName: string;
      lastName: string;
    },
  }): Promise<{
    wallet: {
      accountNumber: string;
      ledgerAccountNumber: string;
      walletId: string;
    };
    provider?: CreateVirtualAccountSyncResponse;
  }> {
    // TODO: check the Org ID and User if they exist, if not exist, create them
    const organization = await this.orgRepo.findByPk(params.organizationId);
    const user = await this.userRepo.findByPk(params.ownerId);

    if (!user) {
      // create the user here
      const userCreated = await this.userService.createUser({
        id: params.ownerId,
        firstName: params.accountName,
      });

      if (!userCreated) {
        throw new AppInputException('Unable to create user account');
      }
    }

    if (!organization) {
      // create the org here
      await this.organizationService.createCafeoneOrganization({
        name: `Cafeone${Math.floor(Math.random() * 10000000)}`,
        ownerId: params.organizationOwnerId,
        id: params.organizationId,
      });
    }

    const kycId = await this.kycProfileService.createUserKycInfo({
      firstName: params.kyc.firstName,
      lastName: params.kyc.lastName,
      userId: params.ownerId,
      idNumber: params.kyc.bvn ?? params.kyc.nin ?? '',
      idType: params.kyc.bvn ? 'BVN' : 'NIN'
    });

    const wallet = await this.walletService.createWallet(
      {
        ...params,
        kycId,
        walletConfig: {
          accountPrefix: '566',
          numberOfLedgerAccounts: 5,
        },
      },
      false,
    );
    const provider = await this.conePayedService.linkVirtualAccountSync({
      accountNumber: wallet.accountNumber,
      accountName: params.accountName,
    });

    return {
      wallet,
      provider,
    };
  }

  async getLedgerAccountPairs(params: { mainAccountNumber: string }) {
    const accounts = await this.accountService.getAccountPairs(params);

    // if (!accounts.A5) {
    //   throw new AppInputException('Incomplete account');
    // }

    return accounts;
  }

  async getLedgerAccount(params: { accountNumber: string }): Promise<IAccount> {
    return this.accountService.getAccount(params);
  }

  async createTransaction(
    params: TransactionInput,
  ): Promise<TransactionResponse> {
    const resp = await this.ledgerTransactionService.createQueuedTransaction(
      params,
    );

    // update virtual balance
    await this.updateVirtualBalance({
      ledgerAccountNumber: resp.entries[0].accountNumber,
      balance: resp.entries[0].balance,
    });

    await this.updateVirtualBalance({
      ledgerAccountNumber: resp.entries[0].accountNumber,
      balance: resp.entries[0].balance,
    });

    return resp;
  }

  async handleInflow(params: {
    providerAccountNumber: string;
    amount: number;
    memo?: string;
    payload: any;
    cafeoneTransactionId: string;
  }): Promise<boolean> {
    const userAccount = await this.walletService.getUserAccountByProvider(
      params.providerAccountNumber,
    );

    const externalRef = params.payload.transaction_id
      ? params.payload.transaction_id.toString()
      : undefined;
    const sessionId = params.payload.source_session_id ?? undefined;

    if (await this.walletTxService.externalReferenceExists(externalRef)) {
      // throw new AppInputException('External Transaction Already exists');
      console.log(
        `External Transaction ${externalRef} Already exists... return true`,
      );
      return true;
    }

    await this.walletTxService.createWalletTransaction({
      id: params.cafeoneTransactionId,
      amount: params.amount,
      toAccountNumber: params.providerAccountNumber,
      memo: params.memo,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      type: WalletTransactionType.EXTERNAL,
      customerName: params.payload.account_name ?? '',
      status: WalletTransactionStatus.SUCCESSFUL,
      ownerId: userAccount.ownerId,
      organizationId: userAccount.customer
        ? userAccount.customer.organizationId
        : undefined,
      externalRef,
      callbackMetaData: params.payload,
      sessionId,
    });

    return true;
  }

  async recordWalletToWalletTransfer(params: any) {
    const tx = await this.walletTxService.createWalletTransaction(params);

    return tx;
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
  }): Promise<InitiateExternalBankTransferResponse> {
    if (!params.clientRef) {
      throw new AppInputException('Cafeone TxId is required');
    }
    const WALLET_PROVIDER = process.env.OUTFLOW_PROVIDER ?? 'payed';
    console.log(params);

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
      provider: WALLET_PROVIDER,
    });
    const ref = tx.id;

    // switch here
    const bankCode = V2_BANK_MAP[params.bankCode]?.code ?? params.bankCode;

    const payload: InitiateExternalBankTransferRequest = {
      account_name: params.accountName,
      account_number: params.toExternalAccountNumber,
      bank_code: bankCode,
      bank_name: params.bankName,
      amount: params.amount,
      reference: `${params.fromWalletAccountNumber}___${ref}`,
      narration:
        params.memo ??
        `Transfer from ${params.fromWalletAccountNumber} to ${params.toExternalAccountNumber}`,
    };

    try {
      // TODO: switch this for Grupp
      const resp = await this.idbankPayedService.initiateTransafer({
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
              reference: params.clientRef ?? '',
              // reference: payload.supabaseReference,
              status: 'success',
              provider: WALLET_PROVIDER,
            });
          } else if (
            resp.transactionStatus &&
            resp.transactionStatus.toLocaleLowerCase().includes('failed')
          ) {
            gruppStatus = WalletTransactionStatus.FAILED;

            await schoolableTransactionCallback({
              accountNumber: params.fromWalletAccountNumber,
              amount: Number(params.amount),
              payload,
              type: 'outflow',
              reference: params.clientRef ?? '',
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

      await this.walletTxService.updateTransactionStatus({
        txId: tx.id,
        status: WalletTransactionStatus.FAILED,
      });

      throw new AppInputException('Unable to transfer funds!!!');
    }
  }

  async updateTransactionStatus(
    params: UpdateWalletTransactionStatusDto,
  ): Promise<void> {
    await this.walletTxService.updateTransactionStatus({
      txId: params.transactionId,
      status: params.status,
    });
  }

  async sumWalletBalances(
    params: WaasAppAggregateWalletBalanceQueryDto,
  ): Promise<WaasAppAggregateWalletBalanceQueryResponseDto> {
    return this.walletService.sumVirtualBalance({
      ...params,
      appId: APP_LABELS.WAAS_APP,
    });
  }

  async checkMaxDailyCumulativeCreditLimit(params: {
    accountNumber: string;
    txAmount?: number;
  }): Promise<void> {
    return this.walletService.checkMaxDailyCumulativeCreditLimit(params);
  }

  async checkKycLimitByWalletId(
    walletId: string,
    txAmount: number,
  ): Promise<void> {
    return this.walletService.checkKycLimitByWalletId(walletId, txAmount);
  }

  private async updateVirtualBalance(params: {
    ledgerAccountNumber: string;
    balance: number;
  }): Promise<void> {
    if (params.balance < 0) {
      return;
    }
    console.log('<<<<<< UPDATING VIRTUAL BALANCE ', params, '>>>>>>');
    try {
      const resp = await this.virtualWalletBalanceRepo.sequelizeInstance.query(
        `UPDATE virtual_wallet_balances SET balance = '${params.balance}' WHERE ledger_account_number = '${params.ledgerAccountNumber}'`,
      );
      console.log('<<<<<< DONE UPDATING VIRTUAL BALANCE ', resp, '>>>>>>');
    } catch (e) {
      console.log(e);
    }
  }
}
