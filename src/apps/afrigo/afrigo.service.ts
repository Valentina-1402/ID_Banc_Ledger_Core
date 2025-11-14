import { Inject, Injectable } from '@nestjs/common';
import { WalletService } from 'src/domain/wallet/wallet.service';
import {
  AfrigoDebitWalletPayloadDto,
  AfrigoDebitWalletResponseDto,
  AfrigoReverseTransactionPayloadDto,
  AfrigoReverseTransactionResponseDto,
  AfrigoWalletBalanceResponseDto,
} from './afrigo.dto';
import { APP_REPOSITORIES } from 'src/core/constants';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import { IWallet } from 'src/core/types/models/wallet.representation';
import { AppInputException } from 'src/core/exceptions';
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from 'src/core/types/enums';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';

@Injectable()
export class AfrigoService {
  constructor(
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTxRepo: WalletTransactionRepository,
  ) {}

  async checkBalance(
    accountNumber: string,
  ): Promise<AfrigoWalletBalanceResponseDto> {
    const account = await this.getWallet(accountNumber);

    return {
      balance: Number(account.balance),
    };
  }

  async debitWallet(
    params: AfrigoDebitWalletPayloadDto,
  ): Promise<AfrigoDebitWalletResponseDto> {
    const account = await this.getWallet(params.accountNumber);

    if (Number(account.balance) < params.amount + params.fee) {
      throw new AppInputException('Insufficient funds');
    }

    const tx = await this.walletTxService.createWalletTransaction({
      amount: -1 * (params.amount + params.fee),
      fromAccountNumber: account.accountNumber,
      memo: 'Afrigo Wallet Debit',
      paymentMethod: PaymentMethod.CARD,
      type: WalletTransactionType.INTERNAL,
      status: WalletTransactionStatus.PENDING,
      customerName: account.accountName ?? '',
      ownerId: account.ownerId,
      organizationId: account.organizationId,
      clientRef: params.transactionRef,
    });

    const txModel = await this.walletTxRepo.findByPk(tx.id);

    if (!txModel) {
      throw new AppInputException(
        'Unable to create Afrigo withdrawal transaction',
      );
    }

    const success = await this.walletService.fundWithdrawal({
      accountNumber: account.accountNumber,
      amount: params.amount + params.fee,
      memo: '',
      metaData: {
        bankDetails: {
          bankCode: '',
          bankName: '',
          accountName: account.accountName ?? '',
          accountNumber: account.accountNumber,
        },
        transactionId: tx.id,
        reference: params.transactionRef,
      },
    });

    if (success) {
      txModel.status = WalletTransactionStatus.SUCCESSFUL;
    } else {
      txModel.status = WalletTransactionStatus.FAILED;
    }

    await txModel.save();

    return {
      transactionId: tx.id,
    };
  }

  async reverseTransaction(
    params: AfrigoReverseTransactionPayloadDto,
  ): Promise<AfrigoReverseTransactionResponseDto> {
    const account = await this.getWallet(params.accountNumber);

    const tx = await this.walletTxRepo.findOne({
      where: {
        clientRef: params.transactionRef,
      },
    });

    if (!tx) {
      throw new AppInputException('Invalid Transaction Reference');
    }

    if (tx.status !== WalletTransactionStatus.SUCCESSFUL) {
      throw new AppInputException('Transaction cannot be reversed');
    }

    if (tx.fromAccountNumber !== account.accountNumber) {
      throw new AppInputException(
        'The provided account number does not match previously transaction account number',
      );
    }

    await this.walletTxService.updateTransactionStatus({
      txId: tx.id,
      status: WalletTransactionStatus.FAILED,
    });

    const respTx = await this.walletTxService.createWalletTransaction({
      amount: Math.abs(tx.amount),
      toAccountNumber: account.accountNumber,
      memo: `Transfer Reversal: N${Math.abs(tx.amount)} to ${
        params.accountNumber
      }`,
      paymentMethod: PaymentMethod.WALLET_TO_WALLET,
      type: WalletTransactionType.INTERNAL,
      customerName: tx.customerName,
      status: WalletTransactionStatus.PENDING,
      ownerId: account.ownerId,
      organizationId: tx.organizationId,
      reversedTxId: tx.id,
      callbackMetaData: params,
    });

    // TODO: Temporarily debit fund wallet here
    const success = await this.walletService.fundWallet({
      accountNumber: tx.fromAccountNumber,
      amount: Math.abs(tx.amount),
      memo: `Transfer Reversal: N${tx.amount} to ${tx.fromAccountNumber}`,
    });

    if (success) {
      await this.walletTxService.updateTransactionStatus({
        txId: respTx.id,
        status: WalletTransactionStatus.SUCCESSFUL,
      });
    }

    return {
      reversalTransactionId: respTx.id,
    };
  }

  private async getWallet(accountNumber: string): Promise<IWallet> {
    const wallet = await this.walletRepo.findOne({
      where: {
        accountNumber,
      },
    });

    if (wallet) {
      const account = await this.walletService.getUserAccount(accountNumber);
      return account;
    } else {
      const account = await this.walletService.getUserAccountByProvider(
        accountNumber,
      );
      return account;
    }
  }
}
