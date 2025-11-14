import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { PosSettlementRepository } from 'src/core/database/repositories/pos-settlement.repo';
import { PosSettlementGroupRepository } from 'src/core/database/repositories/pos-settlement-group.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { AppInputException } from 'src/core/exceptions';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_TYPE,
  POS_TRANSACTION_STATUS,
  QUEUED_POS_TRANSACTION_STATUS,
  QUEUED_POS_TRANSACTION_TYPE,
} from 'src/core/types/enums/pos.enums';
import { WalletService } from '../../wallet/wallet.service';
import { PosCallbackRepository } from 'src/core/database/repositories/pos-callback.repo';
import {
  FilterQueryOrder,
  PaginatedResponse,
  PaginatedResponseWithJoins,
  PaginationInput,
} from 'src/core/types/types';
import PosTransactionModel from 'src/core/database/models/pos-transactions.model';
import PosTerminalCallbackModel from 'src/core/database/models/pos-callback.model';
import { ExportUtility } from '../../utility/export';
import { DateUtil } from 'src/core/utils/date';
import { WalletTransactionRepository } from 'src/core/database/repositories/wallet-transaction.repo';
import QRCode from 'qrcode';
import { Op } from 'sequelize';
import { WalletStatus } from 'src/core/types/enums';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { AuthService } from 'src/domain/auth/auth.service';
import { PosVendorRepository } from 'src/core/database/repositories/pos-vendor.repo';
import { PosTransactionDetailDto, RecordFailedPosTransactionDto } from '../dto';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { CacheService } from 'src/core/services/cache.service';
import { PosFailedTransactionRepository } from 'src/core/database/repositories/pos-failed-transaction.repo';
import PosFailedTransactionModel from 'src/core/database/models/pos-failed-transaction.model';
import { UserService } from 'src/domain/user/user.service';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { AsyncPosService } from '../async-pos/async-pos.service';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { ResolvedCardlessWithdrawalPayload, ResolvedChargeNFCPayload } from '../async-pos/types.pos';
import { QueuedPosTransactionRepository } from 'src/core/database/repositories/queued-post-transaction.repo';
import QueuedPosTransactionModel from 'src/core/database/models/queued-pos-transaction.model';

@Injectable()
export class PosTransactionService {
  constructor(
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT)
    private readonly posSettlementRepo: PosSettlementRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT_GROUP)
    private readonly posSettlementGroupRepo: PosSettlementGroupRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_CALLBACK)
    private readonly posCallbackRepo: PosCallbackRepository,
    @Inject(APP_REPOSITORIES.WALLET_TRANSACTION)
    private readonly walletTransactionRepo: WalletTransactionRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepo: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.POS_VENDOR)
    private readonly vendorRepo: PosVendorRepository,
    @Inject(APP_REPOSITORIES.POS_FAILED_TRANSACTION)
    private readonly posFailedTransactionRepo: PosFailedTransactionRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.QUEUED_POS_TRANSACTION)
    private readonly qPosTransactionRepo: QueuedPosTransactionRepository,
    private readonly exportUtil: ExportUtility,
    private readonly walletService: WalletService,
    private readonly authService: AuthService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly redisService: CacheService,
    private readonly userService: UserService,
    private readonly asyncPos: AsyncPosService,
    private readonly accountService: AccountService,
  ) {}

  async handlePosCallback(params: {
    paymentProcessorName: string;
    rrn?: string;
    terminalId: string;
    cardPan: string;
    amount: number;
    transactionRef?: string;
    date?: string;
    status?: string;
    payload: any;
  }): Promise<void> {
    if (params.transactionRef) {
      const tx = await this.posTransactionRepo.findOne({
        where: {
          externalRef: params.transactionRef,
        },
      });

      if (tx) {
        // throw new AppInputException('Transaction already exist!!!');
        return;
      }
    }

    if (!params.amount) {
      throw new AppInputException('Amount cannot be zero!!!');
    }

    const callback = await this.posCallbackRepo.create({
      paymentProcessorName: params.paymentProcessorName,
      payload: params.payload,
    });

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    if (!terminal.dataValues.accountNumber) {
      throw new AppInputException('pos terminal does not have wallet');
    }

    const profile = await this.posProfileRepo.findByPk(
      terminal.dataValues.posProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: profile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    let transactionVerified = true;

    if (currentSettlementGroup.settlementType === POS_SETTLEMENT_TYPE.MANUAL) {
      transactionVerified = false;
    }

    const wallet = await this.walletService.getUserAccount(
      terminal.dataValues.accountNumber,
    );

    const tx = await this.posTransactionRepo.create({
      callbackId: callback.id,
      posTerminalId: terminal.terminalId,
      settlementGroupId: currentSettlementGroup.id,
      amount: params.amount,
      status: POS_TRANSACTION_STATUS.PENDING,
      externalRef: params.transactionRef,
      walletId: wallet.walletId,
      cardPan: params.cardPan,
      posProfileId: profile.id,
      transactionVerified,
    });
    const qrCodeUrl = await QRCode.toDataURL(`${terminal.id},${tx.id}`);
    const transferred = await this.walletService.fundWallet({
      accountNumber: wallet.accountNumber,
      amount: params.amount,
      memo: `inflow from card: ${params.cardPan}`,
    });

    if (transferred) {
      tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
    } else {
      tx.status = POS_TRANSACTION_STATUS.FAILED;
    }

    tx.qrCode = qrCodeUrl;

    await tx.save();
  }

  async handleNfcCardTransaction(params: {
    terminalId: string;
    cardPan: string;
    amount: number;
    outflowWalletId: string;
    payload: any;
    paymentProcessorName: string;
    serviceCharge: {
      serviceChargeName: string;
      shouldChargeOrganization?: boolean;
    };
    metaData?: any;
    discount?: {
      discountValue: number;
      totalAmount: number;
      memo?: string;
    };
  }): Promise<{
    posTxId: string;
    walletTxRef: string;
    qrCodeUrl: string;
  }> {
    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    const callback = await this.posCallbackRepo.create({
      paymentProcessorName: params.paymentProcessorName,
      payload: params.payload,
    });

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    const chargeAmount = await this.walletService.getServiceChargeAmount({
      txAmount: params.amount,
      serviceChargeName: params.serviceCharge.serviceChargeName,
    });

    if (!terminal.dataValues.accountNumber) {
      throw new AppInputException('pos terminal does not have wallet');
    }

    const profile = await this.posProfileRepo.findByPk(
      terminal.dataValues.posProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: profile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    let transactionVerified = true;

    if (currentSettlementGroup.settlementType === POS_SETTLEMENT_TYPE.MANUAL) {
      transactionVerified = false;
    }

    const wallet = await this.walletService.getUserAccount(
      terminal.dataValues.accountNumber,
    );

    const outflowWallet = await this.walletService.getUserAccountByWalletId(
      params.outflowWalletId,
    );

    if (outflowWallet.status !== WalletStatus.ACTIVE) {
      throw new AppInputException('Card wallet is inactive!');
    }

    if (
      !params.serviceCharge.shouldChargeOrganization &&
      Number(outflowWallet.balance) < params.amount + chargeAmount
    ) {
      throw new AppInputException('Insufficient funds in card wallet!!!');
    }

    const tx = await this.posTransactionRepo.create({
      callbackId: callback.id,
      posTerminalId: terminal.terminalId,
      settlementGroupId: currentSettlementGroup.id,
      amount: params.amount,
      status: POS_TRANSACTION_STATUS.PENDING,
      walletId: wallet.walletId,
      cardPan: params.cardPan,
      posProfileId: profile.id,
      transactionVerified,
      metaData: params.metaData,
    });
    const resp = await this.walletService.walletToWalletTransfer({
      toAccountNumber: wallet.accountNumber,
      fromAccountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      memo: `NFC card transaction from -- ${params.cardPan}`,
      ownerId: outflowWallet.ownerId,
      organizationId:
        profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
          ? profile.ownerId
          : outflowWallet.organizationId,
      clientRef: tx.id,
    });
    // const servChargeResp = await this.walletService.serviceChargeTransfer({
    //   fromAccountNumber: params.serviceCharge.shouldChargeOrganization
    //     ? wallet.accountNumber
    //     : outflowWallet.accountNumber,
    //   txAmount: params.amount,
    //   memo: `Service charge NFC transaction: ${params.cardPan}`,
    //   serviceChargeName: params.serviceCharge.serviceChargeName,
    //   clientRef: resp.txId,
    // });

    // if (resp.successful && servChargeResp.successful) {
    //   tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
    // } else {
    //   tx.status = POS_TRANSACTION_STATUS.FAILED;
    //   await tx.save();
    //   throw new AppInputException('Transaction failed');
    // }

    if (!resp.successful) {
      tx.status = POS_TRANSACTION_STATUS.FAILED;
      await tx.save();
      throw new AppInputException('Transaction failed');
    }

    const servChargeResp = await this.walletService.serviceChargeTransfer({
      fromAccountNumber: params.serviceCharge.shouldChargeOrganization
        ? wallet.accountNumber
        : outflowWallet.accountNumber,
      txAmount: params.amount,
      memo: `Service charge NFC transaction: ${params.cardPan}`,
      serviceChargeName: params.serviceCharge.serviceChargeName,
      clientRef: resp.txId,
    });

    if(servChargeResp.successful) {
      tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
    } else {
      tx.status = POS_TRANSACTION_STATUS.FAILED;
      await tx.save();
      throw new AppInputException('Transaction failed: unable to debit service charge');
    }

    const qrCodeUrl = await QRCode.toDataURL(
      `${terminal.terminalId},${tx.id},${resp.txRef}`,
    );

    tx.qrCode = qrCodeUrl;
    tx.walletTxRef = resp.txRef;

    await tx.save();

    if (params.discount) {
      // fetch cashback wallet here
      const cashbackWalletUser = await this.userService.findByEmail(
        'idbank-cashback@idbank.com',
      );

      if (!cashbackWalletUser) {
        throw new AppInputException('No cashback wallet found');
      }

      const cashbackWallet = await this.walletRepo.findOne({
        where: {
          ownerId: cashbackWalletUser.id,
        },
      });

      if (!cashbackWallet) {
        throw new AppInputException('No cashback wallet');
      }

      try {
        await this.walletService.walletToWalletTransfer({
          toAccountNumber: cashbackWallet.accountNumber,
          fromAccountNumber: wallet.accountNumber,
          amount: params.discount.discountValue,
          memo:
            params.discount.memo ??
            `Cashback of N${params.discount.discountValue} from ${params.cardPan}`,
          ownerId: cashbackWallet.ownerId,
          organizationId:
            profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
              ? profile.ownerId
              : outflowWallet.organizationId,
        });

        await this.walletService.walletToWalletTransfer({
          toAccountNumber: outflowWallet.accountNumber,
          fromAccountNumber: cashbackWallet.accountNumber,
          amount: params.discount.discountValue,
          memo:
            params.discount.memo ??
            `Cashback of N${params.discount.discountValue} to ${params.cardPan}`,
          ownerId: outflowWallet.ownerId,
          organizationId:
            profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
              ? profile.ownerId
              : outflowWallet.organizationId,
        });
      } catch (e) {
        console.log(e);
      }
    } 

    return {
      posTxId: tx.id,
      walletTxRef: resp.txRef,
      qrCodeUrl,
    };
  }


  async qhandleNfcCardTransaction(params: {
    terminalId: string;
    cardPan: string;
    amount: number;
    outflowWalletId: string;
    payload: any;
    paymentProcessorName: string;
    serviceCharge: {
      serviceChargeName: string;
      shouldChargeOrganization?: boolean;
    };
    queuedTxType: QUEUED_POS_TRANSACTION_TYPE,
    organizationName?: string;
    metaData?: any;
    discount?: {
      discountValue: number;
      totalAmount: number;
      memo?: string;
    };
  }): Promise<{
    posTxId: string;
    walletTxRef: string;
    qrCodeUrl: string;
  }> {
    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    const chargeAmount = await this.walletService.getServiceChargeAmount({
      txAmount: params.amount,
      serviceChargeName: params.serviceCharge.serviceChargeName,
    });

    if (!terminal.dataValues.accountNumber) {
      throw new AppInputException('pos terminal does not have wallet');
    }

    const profile = await this.posProfileRepo.findByPk(
      terminal.dataValues.posProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: profile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    let transactionVerified = true;

    if (currentSettlementGroup.settlementType === POS_SETTLEMENT_TYPE.MANUAL) {
      transactionVerified = false;
    }

    const wallet = await this.walletService.getUserAccount(
      terminal.dataValues.accountNumber,
    );

    const outflowWallet = await this.walletService.getUserAccountByWalletId(
      params.outflowWalletId,
    );

    if (outflowWallet.status !== WalletStatus.ACTIVE) {
      throw new AppInputException('Card wallet is inactive!');
    }

    if (
      !params.serviceCharge.shouldChargeOrganization &&
      Number(outflowWallet.balance) < params.amount + chargeAmount
    ) {
      throw new AppInputException('Insufficient funds in card wallet!!!');
    }

    const checkPayloadItems: ResolvedChargeNFCPayload = {
      amount: params.amount,
      organizationId: profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
      ? profile.ownerId
      : outflowWallet.organizationId,
      profileId: profile.id,
      terminalAccountNumber: wallet.accountNumber,
      terminalWalletId: wallet.walletId,
      outflowAccountNumber: outflowWallet.accountNumber,
      outflowWalletId: outflowWallet.walletId,
      outflowWalletOwnerId: outflowWallet.ownerId,
      terminalId: params.terminalId,
      currentSettlementGroupId: currentSettlementGroup.id,
      serviceCharge: params.serviceCharge,
      transactionVerified,
      paymentProcessorName: params.paymentProcessorName,
      cardPan: params.cardPan,
      clientPayload: params.payload,
      metaData: params.metaData,
      discount: params.discount,
    }

    const qTx = await this.asyncPos.createQueuedTransaction({
      organizationId: outflowWallet.organizationId,
      organizationName: params.organizationName,
      terminalId: params.terminalId,
      cardPan: params.cardPan,
      accountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      // sessionId?: string;
      memo: `Queued NFC card transaction from -- ${params.cardPan}`,
      transactionType: params.queuedTxType,
      // appId?: string;
      transactionPayload: checkPayloadItems,
    });

    // PUT OUTFLOW Wallet on LIEN
    await this.accountService.addLien({
      accountNumber: outflowWallet.ledgerAccountNumber,
      reference: qTx.id,
      amount: params.amount,
      memo: `Lien NFC card transaction from -- ${params.cardPan}`
    });
    await this.accountService.addLien({
      accountNumber: params.serviceCharge.shouldChargeOrganization ? wallet.ledgerAccountNumber : outflowWallet.ledgerAccountNumber,
      reference: qTx.shortId,
      // amount: params.amount,
      amount: chargeAmount,
      memo: `Lien NFC card service from -- ${params.cardPan}`
    });

    const qrCodeUrl = await QRCode.toDataURL(
      `${params.terminalId},${qTx.id},${qTx.shortId}`,
    );

    return {
      posTxId: qTx.id,
      walletTxRef: '',
      qrCodeUrl,
    };
  }

  async handleCardlessWithdrawal(params: {
    terminalId: string;
    accountNumber: string;
    transactionPin: string;
    amount: number;
  }): Promise<{
    posTxId: string;
    walletTxRef: string;
    qrCodeUrl: string;
  }> {
    if (!(await this.redisService.userShouldTransact(params.accountNumber))) {
      throw new AppInputException('Wallet should transact after 5 minute!!!');
    }

    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    // const outflowWallet = await this.walletService.getUserAccount(
    //   params.accountNumber,
    // );
    const outflowWallet = await this.walletService.getUserAccountByProvider(
      params.accountNumber,
    );

    const userOldPinIsValid = await this.authService.verifyUserPin(
      outflowWallet.ownerId,
      params.transactionPin,
    );

    if (!userOldPinIsValid) {
      throw new AppInputException('Invalid pin!!!');
    }

    const callback = await this.posCallbackRepo.create({
      paymentProcessorName: 'Internal_Processor',
      payload: {
        ...params,
      },
    });

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    if (!terminal.dataValues.accountNumber) {
      throw new AppInputException('pos terminal does not have wallet');
    }

    const profile = await this.posProfileRepo.findByPk(
      terminal.dataValues.posProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: profile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    let transactionVerified = true;

    if (currentSettlementGroup.settlementType === POS_SETTLEMENT_TYPE.MANUAL) {
      transactionVerified = false;
    }

    const wallet = await this.walletService.getUserAccount(
      terminal.dataValues.accountNumber,
    );

    if (outflowWallet.status !== WalletStatus.ACTIVE) {
      throw new AppInputException('Card wallet is inactive!');
    }

    const userCard = await this.nfcCardRepo.findOne({
      where: {
        walletId: outflowWallet.walletId,
      },
    });

    const chargeAmount = await this.walletService.getServiceChargeAmount({
      txAmount: params.amount,
      serviceChargeName: 'little_app_nfc_charge',
    });

    // Check limit
    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount - chargeAmount,
      walletId: outflowWallet.walletId,
    });

    if (limit.wallet) {
      throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
    }

    if (userCard) {
      const limit = await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        cardId: userCard.id,
      });

      if (limit.card) {
        throw new AppInputException('Card Transaction Limit Exceeded!!!');
      }
    }

    if (Number(outflowWallet.balance) < params.amount + chargeAmount) {
      throw new AppInputException('Insufficient funds in card wallet!!!');
    }

    const tx = await this.posTransactionRepo.create({
      callbackId: callback.id,
      posTerminalId: terminal.terminalId,
      settlementGroupId: currentSettlementGroup.id,
      amount: params.amount,
      status: POS_TRANSACTION_STATUS.PENDING,
      walletId: wallet.walletId,
      // cardPan: params.cardPan,
      posProfileId: profile.id,
      transactionVerified,
    });
    const qrCodeUrl = await QRCode.toDataURL(`${terminal.terminalId},${tx.id}`);
    const resp = await this.walletService.walletToWalletTransfer({
      toAccountNumber: wallet.accountNumber,
      fromAccountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      memo: `Cardless Withdrawal Inflow from: ${params.accountNumber}`,
      ownerId: outflowWallet.ownerId,
      organizationId:
        profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
          ? profile.ownerId
          : outflowWallet.organizationId,
      clientRef: tx.id,
    });
    const servChargeResp = await this.walletService.serviceChargeTransfer({
      fromAccountNumber: outflowWallet.accountNumber,
      txAmount: params.amount,
      memo: `Service charge NFC Cardless transaction`,
      serviceChargeName: 'little_app_nfc_charge',
      clientRef: resp.txId,
    });

    if (resp.successful && servChargeResp.successful) {
      tx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
    } else {
      tx.status = POS_TRANSACTION_STATUS.FAILED;
      await tx.save();
      throw new AppInputException('Transaction failed');
    }

    tx.qrCode = qrCodeUrl;
    tx.walletTxRef = resp.txRef;

    await tx.save();

    await this.redisService.preventUserFromTransactingForAMoment(
      params.accountNumber,
    );

    return {
      posTxId: tx.id,
      walletTxRef: resp.txRef,
      qrCodeUrl,
    };
  }

  async qhandleCardlessWithdrawal(params: {
    terminalId: string;
    accountNumber: string;
    transactionPin: string;
    amount: number;
  }): Promise<{
    posTxId: string;
    walletTxRef: string;
    qrCodeUrl: string;
  }> {
    if (!(await this.redisService.userShouldTransact(params.accountNumber))) {
      throw new AppInputException('Wallet should transact after 5 minute!!!');
    }

    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    // const outflowWallet = await this.walletService.getUserAccount(
    //   params.accountNumber,
    // );
    const outflowWallet = await this.walletService.getUserAccountByProvider(
      params.accountNumber,
    );

    const userOldPinIsValid = await this.authService.verifyUserPin(
      outflowWallet.ownerId,
      params.transactionPin,
    );

    if (!userOldPinIsValid) {
      throw new AppInputException('Invalid pin!!!');
    }

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    if (!terminal.dataValues.accountNumber) {
      throw new AppInputException('pos terminal does not have wallet');
    }

    const profile = await this.posProfileRepo.findByPk(
      terminal.dataValues.posProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid POS profile');
    }

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: profile.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    let transactionVerified = true;

    if (currentSettlementGroup.settlementType === POS_SETTLEMENT_TYPE.MANUAL) {
      transactionVerified = false;
    }

    const wallet = await this.walletService.getUserAccount(
      terminal.dataValues.accountNumber,
    );

    if (outflowWallet.status !== WalletStatus.ACTIVE) {
      throw new AppInputException('Card wallet is inactive!');
    }

    const userCard = await this.nfcCardRepo.findOne({
      where: {
        walletId: outflowWallet.walletId,
      },
    });

    const chargeAmount = await this.walletService.getServiceChargeAmount({
      txAmount: params.amount,
      serviceChargeName: 'little_app_nfc_charge',
    });

    // Check limit
    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount - chargeAmount,
      walletId: outflowWallet.walletId,
    });

    if (limit.wallet) {
      throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
    }

    if (userCard) {
      const limit = await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        cardId: userCard.id,
      });

      if (limit.card) {
        throw new AppInputException('Card Transaction Limit Exceeded!!!');
      }
    }

    if (Number(outflowWallet.balance) < params.amount + chargeAmount) {
      throw new AppInputException('Insufficient funds in card wallet!!!');
    }

    const checkPayloadItems: ResolvedCardlessWithdrawalPayload = {
      amount: params.amount,
      organizationId: profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
      ? profile.ownerId
      : outflowWallet.organizationId,
      profileId: profile.id,
      terminalAccountNumber: wallet.accountNumber,
      terminalWalletId: wallet.walletId,
      outflowAccountNumber: outflowWallet.accountNumber,
      outflowWalletId: outflowWallet.walletId,
      outflowWalletOwnerId: outflowWallet.ownerId,
      terminalId: params.terminalId,
      currentSettlementGroupId: currentSettlementGroup.id,
      transactionVerified,
      paymentProcessorName: 'Internal_Processor',
      clientPayload: {
        ...params,
      },
    }

    const qTx = await this.asyncPos.createQueuedTransaction({
      organizationId: outflowWallet.organizationId,
      // organizationName: params.organizationName,
      terminalId: params.terminalId,
      // cardPan: params.cardPan,
      accountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      memo: `Queued Cardless Withdrawal Inflow from: ${params.accountNumber}`,
      transactionType: QUEUED_POS_TRANSACTION_TYPE.CORE_POS_CARDLESS_WITHDRAWAL,
      transactionPayload: checkPayloadItems,
    });

    // PUT OUTFLOW Wallet on LIEN
    await this.accountService.addLien({
      accountNumber: outflowWallet.ledgerAccountNumber,
      reference: qTx.id,
      amount: params.amount,
      memo: `Lien Cardless Withdrawal Inflow from: ${params.accountNumber}`
    });
    await this.accountService.addLien({
      accountNumber: outflowWallet.ledgerAccountNumber,
      reference: qTx.shortId,
      // amount: params.amount,
      amount: chargeAmount,
      memo: `Lien Cardless Withdrawal Inflow service charge from: ${params.accountNumber}`
    });

    const qrCodeUrl = await QRCode.toDataURL(
      `${params.terminalId},${qTx.id},${qTx.shortId}`,
    );

    await this.redisService.preventUserFromTransactingForAMoment(
      params.accountNumber,
    );

    return {
      posTxId: qTx.id,
      walletTxRef: '',
      qrCodeUrl,
    };
  }

  async listPosTransactionsOld(params: {
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<PosTransactionModel>> {
    return this.posTransactionRepo.fetchPaginatedData(params);
  }

  async listPosTransactions(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosTransactionModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posTransactionRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posTransactionRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async getPosTransactionDetail(
    transactionId: string,
  ): Promise<PosTransactionDetailDto> {
    const posTransaction = await this.posTransactionRepo.findByPk(
      transactionId,
    );

    if (!posTransaction) {
      throw new AppInputException('Invalid transaction ID');
    }

    let accountNumber = '';
    let internalAccountNumber = '';
    let accountName = '';

    if (posTransaction.cardPan) {
      const card = await this.nfcCardRepo.findOne({
        where: {
          pan: posTransaction.cardPan,
        },
      });

      if (card && card.walletId) {
        const wallet = await this.walletService.getUserAccountByWalletId(
          card.walletId,
        );

        accountNumber = wallet.walletProviders[0].providerAccountNumber ?? '';
        accountName = wallet.accountName ?? '';
        internalAccountNumber = wallet.accountNumber;
      }
    }

    return {
      amount: posTransaction.amount,
      qrCode: posTransaction.qrCode ?? '',
      cardPan: posTransaction.cardPan,
      transactionRef: posTransaction.walletTxRef ?? '',
      accountNumber,
      accountName,
      internalAccountNumber,
    };
  }

  async listUserPosTransactions(params: {
    ownerId: string;
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<PosTransactionModel>> {
    const profiles = await this.posProfileRepo.findAll({
      where: {
        ownerId: params.ownerId,
      },
    });

    const profileIds = profiles.map((p) => p.id);

    return this.posTransactionRepo.fetchPaginatedData({
      pagination: {
        pageNumber: params.pagination?.pageNumber ?? 1,
        pageSize: params.pagination?.pageSize ?? 100,
        order: params.pagination?.order ?? FilterQueryOrder.OLDEST_FIRST,
        filter: params.pagination?.filter
          ? {
              $and: [
                {
                  posProfileId: {
                    $in: profileIds,
                  },
                },
                params.pagination?.filter,
              ],
            }
          : {
              posProfileId: {
                $in: profileIds,
              },
            },
      },
    });
  }

  async listUserPosTransactionsByTerminal(params: {
    terminalId: string;
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<PosTransactionModel>> {
    return this.posTransactionRepo.fetchPaginatedData({
      pagination: {
        pageNumber: params.pagination?.pageNumber ?? 1,
        pageSize: params.pagination?.pageSize ?? 100,
        order: params.pagination?.order ?? FilterQueryOrder.OLDEST_FIRST,
        filter: params.pagination?.filter
          ? {
              $and: [
                {
                  posTerminalId: params.terminalId,
                },
                params.pagination?.filter,
              ],
            }
          : {
              posTerminalId: params.terminalId,
            },
      },
    });
  }

  async listTransactionCallbacks(params: {
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<PosTerminalCallbackModel>> {
    return this.posCallbackRepo.fetchPaginatedData(params);
  }

  async exportAndSendDailyTransactions(params: {
    emailAddress: string;
  }): Promise<void> {
    const today = new Date().getTime().toString();
    const startOfDay = DateUtil.startOfDay(today);
    const endOfDay = DateUtil.endOfDay(today);
    const pageSize = 200;
    let pageNumber = 1;
    const transactions: string[][] = [
      ['Terminal Id', 'Status', 'Amount', 'Card Pan', 'Narration'],
    ];
    let hasMoreData = true;

    while (hasMoreData) {
      const posTransactions = await this.listPosTransactionsOld({
        pagination: {
          pageNumber,
          pageSize,
          order: FilterQueryOrder.OLDEST_FIRST,
          filter: {
            $and: [
              {
                createdAt: {
                  $gte: startOfDay,
                },
              },
              {
                createdAt: {
                  $lte: endOfDay,
                },
              },
            ],
          },
        },
      });

      const rows = posTransactions.list.map((tx) => [
        tx.posTerminalId,
        tx.status,
        tx.amount.toString(),
        tx.cardPan,
        tx.externalRef ?? '',
      ]);

      transactions.push(...rows);

      if (posTransactions.total < pageSize) {
        hasMoreData = false;
      } else {
        pageNumber += 1;
      }
    }

    hasMoreData = true;
    const walletTransactions: string[][] = [
      ['Transaction ID', 'Status', 'Amount', 'External Ref', 'Memo'],
    ];
    pageNumber = 1;

    while (hasMoreData) {
      const walletTx = await this.walletTransactionRepo.fetchPaginatedData({
        pagination: {
          pageNumber,
          pageSize,
          order: FilterQueryOrder.OLDEST_FIRST,
          filter: {
            $and: [
              {
                createdAt: {
                  $gte: startOfDay,
                },
              },
              {
                createdAt: {
                  $lte: endOfDay,
                },
              },
              {
                memo: {
                  $ilike: 'inflow from card:%',
                },
              },
            ],
          },
        },
      });

      const rows = walletTx.list.map((tx) => [
        tx.id,
        tx.status,
        tx.amount.toString(),
        tx.externalRef ?? '',
        tx.memo ?? '',
      ]);

      walletTransactions.push(...rows);

      if (walletTx.total < pageSize) {
        hasMoreData = false;
      } else {
        pageNumber += 1;
      }
    }

    console.log(params, new Date(1703497821629).toString());

    const posTxWorkbook = this.exportUtil.createWorkbook();
    posTxWorkbook.createSheet(
      {
        sheetName: 'pos transactions',
      },
      transactions,
    );
    // await posTxWorkbook.saveWorkbookToExcel(
    //   `./pos-tx-${new Date().getTime()}.xlsx`,
    // );
    const { url: posUrl } =
      await posTxWorkbook.saveSheetToExcelANdUploadToCloud(
        'pos-exports',
        'public',
        `pos-tx-${new Date().getTime()}.xlsx`,
      );

    const walletTxWorkbook = this.exportUtil.createWorkbook();
    walletTxWorkbook.createSheet(
      {
        sheetName: 'wallet transactions',
      },
      walletTransactions,
    );
    // await walletTxWorkbook.saveWorkbookToExcel(
    //   `./wallet-tx-${new Date().getTime()}.xlsx`,
    // );
    const { url: walletTxUrl } =
      await walletTxWorkbook.saveSheetToExcelANdUploadToCloud(
        'pos-exports',
        'public',
        `wallet-tx-${new Date().getTime()}.xlsx`,
      );

    console.log({
      posUrl,
      walletTxUrl,
    });
  }

  async verifyPosTransactions(params: {
    vendorId: string;
    transactions: {
      transactionId: string;
      terminalId: string;
    }[];
  }): Promise<{
    unVerifiedTransactions: string[];
  }> {
    const vendor = await this.vendorRepo.findByPk(params.vendorId);

    if (!vendor) {
      throw new AppInputException('Invalid vendor');
    }

    const transactionIds: string[] = [];
    const transactionsMap = new Map<string, string[]>();

    for (const param of params.transactions) {
      const txData = transactionsMap.get(param.transactionId);

      if (txData) {
        txData.push(param.transactionId);
      } else {
        transactionsMap.set(param.terminalId, [param.transactionId]);
      }

      transactionIds.push(param.transactionId);
    }

    const txList = await this.posTransactionRepo.findAll({
      where: {
        id: {
          [Op.in]: transactionIds,
        },
        transactionVerified: false,
        status: POS_TRANSACTION_STATUS.SUCCESSFUL,
      },
    });

    const realTransactionsMap = new Map<string, PosTransactionModel>();

    const unApprovedTxIds: string[] = [];
    // = txList.map((tx) => tx.id);

    for (const tx of txList) {
      if (tx.posProfileId !== vendor.posProfileId) {
        throw new AppInputException(
          'All transactions must belong to same profile as the vendor',
        );
      }
      unApprovedTxIds.push(tx.id);
      realTransactionsMap.set(tx.id, tx);
    }

    console.log(unApprovedTxIds);

    await this.posTransactionRepo.update(
      {
        transactionVerified: true,
        vendorId: params.vendorId,
      },
      {
        where: {
          id: {
            [Op.in]: unApprovedTxIds,
          },
          transactionVerified: false,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      },
    );

    const invalidTransactions: string[] = [];

    for (const id of transactionIds) {
      if (!realTransactionsMap.get(id)) {
        invalidTransactions.push(id);
      }
    }

    return {
      unVerifiedTransactions: invalidTransactions,
    };
  }

  async verifySinglePosTransaction(params: {
    vendorId: string;
    transaction: {
      transactionId: string;
      terminalId: string;
    };
  }): Promise<{
    success: boolean;
    transaction?: {
      id: string;
      amount: number;
    };
    message?: string;
  }> {
    const vendor = await this.vendorRepo.findByPk(params.vendorId);

    if (!vendor) {
      throw new AppInputException('Invalid vendor');
    } 

    let tx: PosTransactionModel | null = null;

    if (params.transaction.transactionId.startsWith('TX-')) {
      const wtx = await this.walletTransactionRepo.findOne({
        where: {
          shortTxRef: params.transaction.transactionId,
        },
      });

      if (!wtx || !wtx.clientRef)
        throw new AppInputException('Invalid POS transaction ID');

      tx = await this.posTransactionRepo.findOne({
        where: {
          id: wtx.clientRef,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      });
    } else {
      tx = await this.posTransactionRepo.findOne({
        where: {
          id: params.transaction.transactionId,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      });

      if (!tx) throw new AppInputException('Invalid POS transaction ID');
    }

    // if (!tx) {
    //   const wtx = await this.walletTransactionRepo.findOne({
    //     where: {
    //       shortTxRef: params.transaction.transactionId,
    //     },
    //   });

    //   if (!wtx || !wtx.clientRef)
    //     throw new AppInputException('Invalid POS transaction ID');

    //   tx = await this.posTransactionRepo.findOne({
    //     where: {
    //       id: wtx.clientRef,
    //       transactionVerified: false,
    //       status: POS_TRANSACTION_STATUS.SUCCESSFUL,
    //     },
    //   });
    // }

    if (!tx) throw new AppInputException('Invalid POS transaction ID');

    if (tx.transactionVerified) {
      return {
        success: false,
        transaction: {
          id: tx.id,
          amount: tx.amount,
        },
        message: 'Transaction already verified',
      };
    }

    if (tx.posProfileId !== vendor.posProfileId) {
      return {
        success: false,
        transaction: {
          id: tx.id,
          amount: tx.amount,
        },
        message: 'Pos transaction must belong to same profile as the vendor',
      };
    }

    await this.posTransactionRepo.update(
      {
        transactionVerified: true,
        vendorId: params.vendorId,
      },
      {
        where: {
          id: tx.id,
          transactionVerified: false,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      },
    );

    return {
      success: true,
      transaction: {
        id: tx.id,
        amount: tx.amount,
      },
      message: 'Pos transaction verified',
    };
  }

  async verifySinglePosTransactionQueued(params: {
    vendorId: string;
    transaction: {
      transactionId: string;
      terminalId: string;
    };
  }): Promise<{
    success: boolean;
    transaction?: {
      id: string;
      amount: number;
    };
    message?: string;
  }> {
    let qPosTx: QueuedPosTransactionModel | null;

    if(params.transaction.transactionId.length > 6) {
      qPosTx = await this.qPosTransactionRepo.findByPk(params.transaction.transactionId)
    } else {
      qPosTx = await this.qPosTransactionRepo.findOne({
        where: {
          shortId: params.transaction.transactionId,
        }
      });
    }

    if(!qPosTx) {
      throw new AppInputException('Invalid transaction ref')
    }

    if(!qPosTx.responsePayload) {
      throw new AppInputException('Queued transaction does not have a response payload yet')
    }

    if(qPosTx.status !== QUEUED_POS_TRANSACTION_STATUS.SUCCESSFUL) {
      throw new AppInputException('Queued Transaction is not succesful')
    }

    const newTxId = <string>qPosTx.responsePayload.walletTxRef
    
    const vendor = await this.vendorRepo.findByPk(params.vendorId);

    if (!vendor) {
      throw new AppInputException('Invalid vendor');
    } 

    let tx: PosTransactionModel | null = null;

    if (newTxId.startsWith('TX-')) {
      const wtx = await this.walletTransactionRepo.findOne({
        where: {
          shortTxRef: newTxId,
        },
      });

      if (!wtx || !wtx.clientRef)
        throw new AppInputException('Invalid POS transaction ID');

      tx = await this.posTransactionRepo.findOne({
        where: {
          id: wtx.clientRef,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      });
    } else {
      tx = await this.posTransactionRepo.findOne({
        where: {
          id: newTxId,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      });

      if (!tx) throw new AppInputException('Invalid POS transaction ID');
    }

    if (!tx) throw new AppInputException('Invalid POS transaction ID');

    if (tx.transactionVerified) {
      return {
        success: false,
        transaction: {
          id: tx.id,
          amount: tx.amount,
        },
        message: 'Transaction already verified',
      };
    }

    if (tx.posProfileId !== vendor.posProfileId) {
      return {
        success: false,
        transaction: {
          id: tx.id,
          amount: tx.amount,
        },
        message: 'Pos transaction must belong to same profile as the vendor',
      };
    }

    await this.posTransactionRepo.update(
      {
        transactionVerified: true,
        vendorId: params.vendorId,
      },
      {
        where: {
          id: tx.id,
          transactionVerified: false,
          status: POS_TRANSACTION_STATUS.SUCCESSFUL,
        },
      },
    );

    return {
      success: true,
      transaction: {
        id: tx.id,
        amount: tx.amount,
      },
      message: 'Pos transaction verified',
    };
  }

  async recordFailedPosTransaction(
    params: RecordFailedPosTransactionDto,
  ): Promise<void> {
    if (params.accountNumber && params.cardPan) {
      throw new AppInputException('Account number or card pan is required!!!');
    }

    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!terminal) {
      throw new AppInputException('Invalid pos terminal ID');
    }

    const metaData = params;

    const record = {
      posProfileId: terminal.posProfileId,
      outflowWalletId: '',
      inflowWalletId: '',
      amount: params.amount,
      terminalId: params.terminalId,
      userId: '',
      memo: params.memo,
      metaData,
    };

    if (terminal.accountNumber) {
      const wallet = await this.walletService.getUserAccount(
        terminal.dataValues.accountNumber,
      );

      record.inflowWalletId = wallet.walletId;
    }

    if (params.accountNumber) {
      const outflowWallet = await this.walletService.getUserAccountByProvider(
        params.accountNumber,
      );

      record.userId = params.userId ?? outflowWallet.customer?.id ?? '';
      record.outflowWalletId = outflowWallet.walletId;
    } else {
      const nfcCard = await this.nfcCardRepo.findOne({
        where: {
          pan: params.cardPan,
        },
      });

      record.userId = params.userId ?? nfcCard?.userId ?? '';
      record.outflowWalletId = nfcCard?.walletId ?? '';
    }

    await this.posFailedTransactionRepo.create(record);
  }

  async listClientFailedPosTransactionRecords(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<PosFailedTransactionModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.posFailedTransactionRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.posFailedTransactionRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async countPosTransactions(data: string[]): Promise<number> {
    const filter = {
      [Op.or]: data.map((id) => {
        return { posProfileId: id };
      }),
    };
    const transactions = await this.posTransactionRepo.findAll({
      where: filter,
    });
    return transactions.length;
  }

  async activePosTerminals(data: string[]): Promise<number> {
    let active = 0;
    for (let i = 0; i < data.length; i++) {
      const filter = { posProfileId: data[i] };
      const transactions = await this.posTransactionRepo.count({
        where: filter,
      });
      if (transactions) active += 1;
    }
    return active;
  }
}
