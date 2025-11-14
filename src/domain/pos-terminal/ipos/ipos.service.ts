import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import IposTerminalModel from 'src/core/database/models/ipos-terminal.model';
import { IposTerminalRepository } from 'src/core/database/repositories/ipos-terminal.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import {
  ChargeProfileChannelItemDto,
  ChargeProfileChannelsDto,
  CreateIposChargeProfileDto,
  CreateIposChargeProfileResponseDto,
  CreateIposTerminalDto,
  IposChargeNfcCardResponseDto,
  IposPagination,
  IposTerminalInfo,
  ListIposUnassignedTerminalsDto,
  UpdateIposTerminalDto,
} from './ipos.types';
import { AppInputException } from 'src/core/exceptions';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { StringUtil } from 'src/core/utils/string-util';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { IposPriceProfileRepository } from 'src/core/database/repositories/ipos-price-profile.repo';
import {
  HttpFullQuery,
  HttpResourceQuery,
  PaginationQueryDto,
} from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { UserService } from 'src/domain/user/user.service';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { PaymentMethod } from 'src/core/types/enums';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import QRCode from 'qrcode';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
// import IposPriceProfileModel from 'src/core/database/models/ipos-price-profile.model';
import IposChargeProfileModel from 'src/core/database/models/ipos-charge-profile.model';
import { WalletOverdraftRepository } from 'src/core/database/repositories/wallet-overdraft.respo';
import {
  // IPOS_CHARGE_PROFILE_TYPE,
  POS_PAYMENT_CHANNEL,
  POS_SETTLEMENT_TYPE,
  POS_TRANSACTION_STATUS,
  QUEUED_POS_TRANSACTION_TYPE,
} from 'src/core/types/enums/pos.enums';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { IposUtilService } from './ipos-util.service';
import { PosTransactionRepository } from 'src/core/database/repositories/pos-transactions.repo';
import { PosCallbackRepository } from 'src/core/database/repositories/pos-callback.repo';
import { PosFailedTransactionRepository } from 'src/core/database/repositories/pos-failed-transaction.repo';
import { PosSettlementGroupRepository } from 'src/core/database/repositories/pos-settlement-group.repo';
import WalletTransactionModel from 'src/core/database/models/wallet-transaction.model';
import { IposPosTransactionEvent } from 'src/core/events/payed-pos/IposPosTransactionEvent.event';
import { ChargeProfileChannels } from 'src/core/types/models/pos.representation';
import { ResolvedIposChargeNFCPayload } from '../async-pos/types.pos';
import { AsyncPosService } from '../async-pos/async-pos.service';
import { AccountService } from 'src/domain/ledger/account/account.service';

@Injectable()
export class IposService {
  constructor(
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.IPOS_TERMINAL)
    private readonly iPosTerminalRepo: IposTerminalRepository,
    @Inject(APP_REPOSITORIES.IPOS_PRICE_PROFILE)
    private readonly iPriceProfileRepo: IposPriceProfileRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepo: OrganizationRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    @Inject(APP_REPOSITORIES.WALLET_OVERDRAFT)
    private readonly walletOverdraftRepo: WalletOverdraftRepository,
    @Inject(APP_REPOSITORIES.POS_TRANSACTION)
    private readonly posTransactionRepo: PosTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_CALLBACK)
    private readonly posCallbackRepo: PosCallbackRepository,
    @Inject(APP_REPOSITORIES.POS_FAILED_TRANSACTION)
    private readonly posFailedTransactionRepo: PosFailedTransactionRepository,
    @Inject(APP_REPOSITORIES.POS_SETTLEMENT_GROUP)
    private readonly posSettlementGroupRepo: PosSettlementGroupRepository,

    private readonly walletService: WalletService,
    private readonly cardService: NfcCardsService,
    private readonly userService: UserService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly walletTxService: WalletTransactionService,
    private readonly posTerminalService: PosTerminalService,
    private readonly iposUtilService: IposUtilService,
    private readonly asyncPos: AsyncPosService,
    private readonly accountService: AccountService,
  ) {}

  async createPosTerminal(
    params: CreateIposTerminalDto,
  ): Promise<IposTerminalModel> {
    const epos = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!epos) {
      throw new AppInputException('Invalid POS terminal Id');
    }

    if (epos.posProfileId) {
      throw new AppInputException('POS Terminal already assigned');
    }

    const profile = await this.posProfileRepo.findOne({
      where: {
        name: 'payed_pos_profile',
      },
    });

    if (!profile) {
      throw new AppInputException('Pos Profile not found');
    }

    const pricingProfile = await this.iPriceProfileRepo.findByPk(
      params.pricingProfileId,
    );

    if (!pricingProfile) {
      throw new AppInputException('Invalid pricing profile ID');
    }

    // if (pricingProfile.iposId) {
    //   throw new AppInputException('Pricing profile already assigned');
    // }

    let posPin: string | undefined = undefined;

    if (params.pin) {
      posPin = StringUtil.validateAndEncryptPosPin(params.pin);
    }

    if (posPin) {
      epos.terminalPin = posPin;
    }

    epos.set('posProfileId', profile.id);
    await epos.save();

    const iposData = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (iposData) {
      return iposData;
    }

    let accountNumber = '';
    let nubanAccountNumber = '';

    if (epos.accountNumber) {
      const acct = await this.walletService.getUserAccount(epos.accountNumber);
      accountNumber = acct.accountNumber;
      nubanAccountNumber = acct.walletProviders[0]?.providerAccountNumber ?? '';
    } else {
      const wallet = await this.walletService.createPosWallet({
        accountName: params.name,
        posTerminalId: params.terminalId,
      });

      accountNumber = wallet.accountNumber;
      nubanAccountNumber = wallet.nubanAccountNumber;
    }

    const ipos = await this.iPosTerminalRepo.create({
      accountNumber: accountNumber,
      nubanAccountNumber: nubanAccountNumber,
      externalSettlementAccount: params.settlementSetting,
      name: params.name,
      terminalId: params.terminalId,
      chargeProfileId: params.pricingProfileId,
    });

    epos.set('accountNumber', accountNumber);
    pricingProfile.iposId = ipos.id;
    await epos.save();
    await pricingProfile.save();

    await this.posSettlementGroupRepo.create({
      isCurrent: true,
      isCompleted: false,
      posProfileId: ipos.id,
      settlementType: POS_SETTLEMENT_TYPE.MANUAL,
      isApproved: true,
      // ownerId: params.userId,
    });
    return ipos;
  }

  async createIposChargeProfile(
    params: CreateIposChargeProfileDto,
  ): Promise<CreateIposChargeProfileResponseDto> {
    if (
      !params.channels.debitCard &&
      !params.channels.nfcCard &&
      !params.channels.nubanTransfer &&
      !params.channels.qrCode
    ) {
      throw new AppInputException('At least one channel is required');
    }

    if (params.chargeWalletId) {
      const overdraft = await this.walletOverdraftRepo.findOne({
        where: {
          walletId: params.chargeWalletId,
        },
      });

      if (!overdraft) {
        throw new AppInputException(
          'Charge wallet must be an overdraft wallet',
        );
      }
    }

    const profileChannels: ChargeProfileChannels = this.parseChannels(
      params.channels,
    );

    // if (
    //   params.chargeProfileType === IPOS_CHARGE_PROFILE_TYPE.VIRTUAL_ACCOUNT &&
    //   !params.virtualAccountNumber
    // ) {
    //   throw new AppInputException(
    //     'Virtual account number is required when creating profile for virtual account',
    //   );
    // }

    // if (
    //   params.chargeProfileType === IPOS_CHARGE_PROFILE_TYPE.POS &&
    //   params.virtualAccountNumber
    // ) {
    //   throw new AppInputException(
    //     'Virtual account number is NOT required when creating POS charge profile',
    //   );
    // }

    const chargeProfile = await this.iPriceProfileRepo.create({
      name: params.name,
      description: params.description,
      type: params.chargeProfileType,
      channels: profileChannels,
      chargeWalletId: params.chargeWalletId,
    });

    return {
      id: chargeProfile.id,
    };
  }

  async updateChargeProfile(params: {
    chargeProfileId: string;
    name?: string;
    description?: string;
    chargeWalletId?: string;
    chargeProfileChannels?: ChargeProfileChannelsDto;
  }): Promise<void> {
    const profile = await this.iPriceProfileRepo.findByPk(
      params.chargeProfileId,
    );

    if (!profile) {
      throw new AppInputException('Invalid profile ID');
    }

    if (params.chargeWalletId) {
      const overdraft = await this.walletOverdraftRepo.findOne({
        where: {
          walletId: params.chargeWalletId,
        },
      });

      if (!overdraft) {
        throw new AppInputException(
          'Charge wallet must be an overdraft wallet',
        );
      }

      profile.chargeWalletId = params.chargeWalletId;
    }

    if (params.chargeProfileChannels) {
      const profileChannels: ChargeProfileChannels = this.parseChannels(
        params.chargeProfileChannels,
      );

      profile.channels = profileChannels;
      profile.changed('channels', true);
    }

    await profile.save();
  }

  async updateIposTerminal(params: UpdateIposTerminalDto): Promise<void> {
    const iposData = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!iposData) {
      throw new AppInputException('terminal is not an Ipos');
    }

    if (params.pricingProfileId) {
      const pricingProfile = await this.iPriceProfileRepo.findByPk(
        params.pricingProfileId,
      );

      if (!pricingProfile) {
        throw new AppInputException('Invalid pricing profile ID');
      }

      // pricingProfile.iposId = iposData.id;
      // await pricingProfile.save();
      iposData.chargeProfileId = pricingProfile.id;
    }

    if (params.settlementAccoun) {
      iposData.externalSettlementAccount = params.settlementAccoun;
      iposData.changed('externalSettlementAccount', true);
    }

    await iposData.save();
  }

  async chargeNfcCard(params: {
    amount: number;
    cardPan: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel: POS_PAYMENT_CHANNEL;
    hash: string;
  }): Promise<IposChargeNfcCardResponseDto> {
    if (
      !this.isValideHash({
        hash: params.hash,
        payloadStr:
          params.amount +
          params.cardPan +
          params.eposTerminalId +
          params.eposTerminalSerialNumber,
      })
    ) {
      throw new AppInputException('Invalid payload');
    }

    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    const userCard = await this.cardService.getCardByPan(params.cardPan);

    if (!userCard) {
      throw new AppInputException('Card Pan supplied does not exist!!!');
    }

    if (!userCard.walletId) {
      throw new AppInputException('Card is not linked to a wallet!!!');
    }

    if (!userCard.userId) {
      throw new AppInputException('Card is not assigned!!!');
    }

    if (!userCard.organizationId) {
      throw new AppInputException('Card not linked to any organization');
    }

    if (userCard.status !== CardStatus.ACTIVE) {
      throw new AppInputException('Card is not enabled!');
    }

    const organization = await this.organizationRepo.findByPk(
      userCard.organizationId,
    );
    const user = await this.userService.findById(userCard.userId);

    if (!organization) {
      throw new AppInputException('Invalid organization ID');
    }

    if (!user) {
      throw new AppInputException('Invalid user ID');
    }

    const hashedPin = await this.userService.getUserHashedPin({
      userId: userCard.userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) {
      return {
        isTransactionPinSet: false,
        transactionInfo: undefined,
      };
    }

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const iposTerminal = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: params.eposTerminalId,
      },
    });

    if (!iposTerminal) {
      throw new AppInputException('Invalid Ipos terminal');
    }

    if (!iposTerminal.accountNumber) {
      throw new AppInputException('Ipos account not found');
    }

    const serviceChargeRevenueWallet =
      await this.walletService.getUserAccountByTag(
        'ipos_service_charge_revenue',
      );

    if (!serviceChargeRevenueWallet) {
      throw new AppInputException('schoolable service charge wallet not found');
    }

    const chargeInfo = await this.iposUtilService.getCharge({
      chargeProfileId: iposTerminal.chargeProfileId,
      amount: params.amount,
      channel: params.channel,
    });

    const chargeAmount = chargeInfo.chargeAmount;

    const walletLimit =
      await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        walletId: userCard.walletId,
        memo: params.memo,
      });

    if (walletLimit.wallet) {
      throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
    }

    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount - chargeAmount,
      cardId: userCard.id,
      memo: params.memo,
    });

    if (limit.card) {
      throw new AppInputException('Card Transaction Limit Exceeded!!!');
    }

    const callback = await this.posCallbackRepo.create({
      paymentProcessorName: 'payed_pos',
      payload: params,
    });

    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: iposTerminal.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    const outflowWallet = await this.walletService.getUserAccountByWalletId(
      userCard.walletId,
    );

    const wallet = await this.walletService.getUserAccount(
      iposTerminal.accountNumber,
    );

    const posTx = await this.posTransactionRepo.create({
      callbackId: callback.id,
      posTerminalId: iposTerminal.terminalId,
      settlementGroupId: currentSettlementGroup.id,
      amount: params.amount,
      status: POS_TRANSACTION_STATUS.PENDING,
      walletId: wallet.walletId,
      cardPan: params.cardPan,
      posProfileId: iposTerminal.id,
      transactionVerified: true,
      metaData: params,
    });

    const resp = await this.walletService.walletToWalletTransfer({
      toAccountNumber: wallet.accountNumber,
      fromAccountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      memo: `Payed POS card transaction from -- ${params.cardPan}`,
      ownerId: outflowWallet.ownerId,
      organizationId: outflowWallet.organizationId,
      paymentMethod:
        params.channel && params.channel === POS_PAYMENT_CHANNEL.DEBIT_CARD
          ? PaymentMethod.DEBIT_CARD
          : PaymentMethod.NFC_CARD,
      clientRef: `${posTx.id}_pos_${params.eposTerminalId}`,
    });

    const charge = await this.walletService.walletToWalletTransfer({
      toAccountNumber: serviceChargeRevenueWallet.accountNumber,
      fromAccountNumber: chargeInfo.profile.chargeWalletId
        ? chargeInfo.profile.chargeWalletId
        : iposTerminal.accountNumber,
      amount: chargeAmount,
      memo:
        params.memo ??
        `Service charge ${params.channel} transaction: ${params.cardPan}`,
      clientRef: resp.txRef,
    });

    const tx = await this.walletTxService.getRawWalletTransactionById(
      resp.txId,
    );

    if (!tx) {
      throw new AppInputException('Unable to process card transaction');
    }

    if (resp.successful && charge.successful) {
      posTx.status = POS_TRANSACTION_STATUS.SUCCESSFUL;
    } else {
      posTx.status = POS_TRANSACTION_STATUS.FAILED;
      await posTx.save();
      throw new AppInputException('Transaction failed');
    }

    const qrCodeUrl = await QRCode.toDataURL(
      `${params.eposTerminalId},${posTx.id},${resp.txRef}`,
    );

    let discountValue = 0;

    if (params.discountInPercent && params.discountInPercent > 0) {
      discountValue = Math.fround(
        params.discountInPercent * params.amount * 0.01,
      );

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
          amount: discountValue,
          memo: `Cashback of N${discountValue} from ${params.cardPan}`,
          ownerId: cashbackWallet.ownerId,
          organizationId: outflowWallet.organizationId,
        });

        await this.walletService.walletToWalletTransfer({
          toAccountNumber: outflowWallet.accountNumber,
          fromAccountNumber: cashbackWallet.accountNumber,
          amount: discountValue,
          memo: `Cashback of N${discountValue} to ${params.cardPan}`,
          ownerId: outflowWallet.ownerId,
          organizationId: outflowWallet.organizationId,
        });
      } catch (e) {
        console.log(e);
      }
    }

    tx.txMetaData = {
      payload: {
        ...params,
        transactionPin: undefined,
      },
      serviceChargeAmount: chargeAmount,
      discountApplied: discountValue,
    };
    tx.changed('txMetaData', true);
    await tx.save();

    // const tx = {
    //   shortTxRef: 'Tx-234343',
    // };
    // const resp = {
    //   successful: true,
    //   txRef: 'Ref-12345',
    // };
    // const qrCodeUrl = 'QR-12345';

    await this.iposUtilService.sendWebhook({
      payload: new IposPosTransactionEvent({
        transactionReference: tx.shortTxRef ?? '',
        cardReference: userCard.id,
        amount: params.amount - discountValue,
        discountAmount: discountValue,
        currency: 'NGN',
        serviceFee: chargeAmount,
        status: resp.successful ? 'success' : 'failed',
        statusCode: resp.successful ? '00' : '401',
        transactionType: 'nfccard',
        terminalId: params.eposTerminalId,
        serialNumber: params.eposTerminalSerialNumber,
        statusDescription: resp.successful ? 'success' : 'failed',
        transactionDate: new Date().getTime().toString(),
        channel: params.channel,
        organizationName: organization.name,
        accountNumber:
          outflowWallet.walletProviders[0]?.providerAccountNumber ?? '',
        accountName:
          outflowWallet.walletProviders[0]?.providerAccountName ?? '',
      }),
    });

    return {
      isTransactionPinSet: true,
      transactionInfo: {
        transactionRef: resp.txRef,
        qrCode: qrCodeUrl,
        cardPan: params.cardPan,
        amount: params.amount,
        accountNumber: outflowWallet.accountNumber,
        customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
        organizationName: organization.name,
        discountAmount: discountValue,
        date: new Date().toString(),
        channel: params.channel,
      },
    };
  }

  async qChargeNfcCard1(params: {
    amount: number;
    cardPan: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel: POS_PAYMENT_CHANNEL;
    hash: string;
  }): Promise<IposChargeNfcCardResponseDto> {
    if (
      !this.isValideHash({
        hash: params.hash,
        payloadStr:
          params.amount +
          params.cardPan +
          params.eposTerminalId +
          params.eposTerminalSerialNumber,
      })
    ) {
      throw new AppInputException('Invalid payload');
    }

    if (params.amount <= 0) {
      throw new AppInputException('Amount cannot be <= 0!!!');
    }

    const userCard = await this.cardService.getCardByPan(params.cardPan);

    if (!userCard) {
      throw new AppInputException('Card Pan supplied does not exist!!!');
    }

    if (!userCard.walletId) {
      throw new AppInputException('Card is not linked to a wallet!!!');
    }

    if (!userCard.userId) {
      throw new AppInputException('Card is not assigned!!!');
    }

    if (!userCard.organizationId) {
      throw new AppInputException('Card not linked to any organization');
    }

    if (userCard.status !== CardStatus.ACTIVE) {
      throw new AppInputException('Card is not enabled!');
    }

    const organization = await this.organizationRepo.findByPk(
      userCard.organizationId,
    );
    const user = await this.userService.findById(userCard.userId);

    if (!organization) {
      throw new AppInputException('Invalid organization ID');
    }

    if (!user) {
      throw new AppInputException('Invalid user ID');
    }

    const hashedPin = await this.userService.getUserHashedPin({
      userId: userCard.userId,
      pin: params.transactionPin,
    });

    if (!hashedPin) {
      return {
        isTransactionPinSet: false,
        transactionInfo: undefined,
      };
    }

    const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);

    if (!isValidPin) {
      throw new AppInputException('Invalid transaction PIN!!!');
    }

    const iposTerminal = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: params.eposTerminalId,
      },
    });

    if (!iposTerminal) {
      throw new AppInputException('Invalid Ipos terminal');
    }

    if (!iposTerminal.accountNumber) {
      throw new AppInputException('Ipos account not found');
    }

    const serviceChargeRevenueWallet =
      await this.walletService.getUserAccountByTag(
        'ipos_service_charge_revenue',
      );

    if (!serviceChargeRevenueWallet) {
      throw new AppInputException('schoolable service charge wallet not found');
    }

    const chargeInfo = await this.iposUtilService.getCharge({
      chargeProfileId: iposTerminal.chargeProfileId,
      amount: params.amount,
      channel: params.channel,
    });

    const chargeAmount = chargeInfo.chargeAmount;

    const walletLimit =
      await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        walletId: userCard.walletId,
        memo: params.memo,
      });

    if (walletLimit.wallet) {
      throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
    }

    const limit = await this.transactionLimitService.exceedsTransactionLimit({
      amount: params.amount - chargeAmount,
      cardId: userCard.id,
      memo: params.memo,
    });

    if (limit.card) {
      throw new AppInputException('Card Transaction Limit Exceeded!!!');
    }


    const currentSettlementGroup = await this.posSettlementGroupRepo.findOne({
      where: {
        posProfileId: iposTerminal.id,
        isCurrent: true,
      },
    });

    if (!currentSettlementGroup) {
      throw new AppInputException('No current settlement group found!!!');
    }

    const outflowWallet = await this.walletService.getUserAccountByWalletId(
      userCard.walletId,
    );

    const wallet = await this.walletService.getUserAccount(
      iposTerminal.accountNumber,
    );

    let serviceChargeDebitAccountNumber = '';
    let serviceChargeDebitLedgerAccountNumber = '';

    if(chargeInfo.profile.chargeWalletId) {
        const w = await this.walletService.getUserAccountByWalletId(chargeInfo.profile.chargeWalletId)
        serviceChargeDebitAccountNumber = w.accountNumber;
        serviceChargeDebitLedgerAccountNumber = w.ledgerAccountNumber;
      } else {
        const w = await this.walletService.getUserAccount(iposTerminal.accountNumber)
        serviceChargeDebitAccountNumber = w.accountNumber;
        serviceChargeDebitLedgerAccountNumber = w.ledgerAccountNumber;
      }

    const checkPayloadItems: ResolvedIposChargeNFCPayload = {
      amount: params.amount,
      organizationId: outflowWallet.organizationId,
      organizationName: organization.name,
      terminalAccountNumber: wallet.accountNumber,
      terminalSerialNumber: params.eposTerminalSerialNumber,
      terminalWalletId: wallet.walletId,
      outflowAccountNumber: outflowWallet.accountNumber,
      outflowWalletId: outflowWallet.walletId,
      outflowWalletOwnerId: outflowWallet.ownerId,
      terminalId: params.eposTerminalId,
      currentSettlementGroupId: currentSettlementGroup.id,
      cardPan: params.cardPan,
      cardReference: userCard.id,
      clientPayload: {
        ...params,
        transactionPin: undefined,
      },
      metaData: {
        payload: {
          ...params,
          transactionPin: undefined,
        },
        serviceChargeAmount: chargeAmount,
        discountApplied: Math.fround(
          (params.discountInPercent ?? 0) * params.amount * 0.01
        ),
      },
      customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
      posProfileId: iposTerminal.id,
      serviceChargeRevenueWalletAccountNumber: serviceChargeRevenueWallet.accountNumber,
      serviceChargeDebitAccountNumber,
      chargeAmount,
      channel: params.channel,
      outflowWalletAccountName: outflowWallet.walletProviders[0]?.providerAccountName ?? '',
      outflowWalletNubanAccount: outflowWallet.walletProviders[0]?.providerAccountNumber ?? '',
    }

    const qTx = await this.asyncPos.createQueuedTransaction({
      organizationId: outflowWallet.organizationId,
      organizationName: organization.name,
      terminalId: params.eposTerminalId,
      cardPan: params.cardPan,
      accountNumber: outflowWallet.accountNumber,
      amount: params.amount,
      // sessionId?: string;
      memo: `Queued NFC card transaction from -- ${params.cardPan}`,
      transactionType: QUEUED_POS_TRANSACTION_TYPE.IPOS_NFC_CHARGE,
      // appId?: string;
      transactionPayload: checkPayloadItems,
    });

    const qrCodeUrl = await QRCode.toDataURL(
      `${params.eposTerminalId},${qTx.id},${qTx.shortId}`,
    );

    // PUT OUTFLOW Wallet on LIEN
    await this.accountService.addLien({
      accountNumber: outflowWallet.ledgerAccountNumber,
      reference: qTx.id,
      amount: params.amount,
      memo: `Lien NFC card transaction from -- ${params.cardPan}`
    });
    await this.accountService.addLien({
      accountNumber: serviceChargeDebitLedgerAccountNumber,
      reference: qTx.shortId,
      // amount: params.amount,
      amount: chargeAmount,
      memo: `Lien NFC card service charge from -- ${params.cardPan}`
    });

    return {
      isTransactionPinSet: true,
      transactionInfo: {
        transactionRef: qTx.shortId,
        qrCode: qrCodeUrl,
        cardPan: params.cardPan,
        amount: params.amount,
        accountNumber: outflowWallet.accountNumber,
        customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
        organizationName: organization.name,
        discountAmount:  Math.fround(
          (params.discountInPercent ?? 0) * params.amount * 0.01
        ),
        date: new Date().toString(),
        channel: params.channel,
      },
    };
  }

  async listIposTerminals(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<IposTerminalModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.iPosTerminalRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.iPosTerminalRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async listUnassignedPosTerminals(
    params: IposPagination,
  ): Promise<ListIposUnassignedTerminalsDto> {
    const pageNumber = params.pageNumber ?? 1;
    const pageSize = params.pageSize ?? 50;

    const filter = {
      posProfileId: null,
    };

    const totalPos = await this.posTerminalRepo.count({
      where: filter,
    });
    const posTerminals = await this.posTerminalRepo.findAll({
      where: filter,
      offset: (pageNumber - 1) * pageSize,
      limit: pageSize,
    });

    return {
      total: totalPos,
      count: posTerminals.length,
      list: posTerminals.map((t) => {
        return {
          terminalId: t.terminalId,
          serialNumber: t.serialNumber,
        };
      }),
    };
  }

  async listPosTransactions(params: {
    query: PaginationQueryDto;
    terminalId: string;
  }): Promise<PaginatedResponseWithJoins<WalletTransactionModel>> {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, {
      clientRef: {
        $ilike: `%_pos_${params.terminalId}`,
      },
    });
    const resp = await this.walletTxService.listWalletTransactions({
      queryInput: mergedInput,
    });

    return resp;
  }

  async listPosSettlements(params: {
    query: PaginationQueryDto;
    terminalId?: string;
  }) {
    const queryInput = HttpResourceQuery.extractQuery(params.query);
    let filter = {};

    if (params.terminalId) {
      filter = {
        terminalId: params.terminalId,
        label: 'ipos_app',
      };
    } else {
      filter = {
        label: 'ipos_app',
      };
    }

    const mergedInput = HttpResourceQuery.mergeQueryFilter(queryInput, filter);
    const resp = await this.iposUtilService.listSettlements({
      queryInput: mergedInput,
    });

    return resp;
  }

  async getTerminalInfo(params: {
    terminalId: string;
  }): Promise<IposTerminalInfo> {
    const ipos = await this.iPosTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!ipos) {
      throw new AppInputException('Terminal does not exist or not assigned!!!');
    }

    return ipos.dataValues;
  }

  async listIposPricingProfiles(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<IposChargeProfileModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.iPriceProfileRepo
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.iPriceProfileRepo
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async setUserPinByCardPan(params: {
    cardPan: string;
    pin: string;
    hash: string;
  }): Promise<void> {
    if (
      !this.isValideHash({
        hash: params.hash,
        payloadStr: params.cardPan + params.pin,
      })
    ) {
      throw new AppInputException('Invalid payload');
    }

    const userCard = await this.cardService.getCardByPan(params.cardPan);

    if (!userCard) {
      throw new AppInputException('Card Pan supplied does not exist!!!');
    }

    if (!userCard.walletId) {
      throw new AppInputException('Card is not linked to a wallet!!!');
    }

    if (!userCard.userId) {
      throw new AppInputException('Card is not assigned!!!');
    }

    await this.posTerminalService.setUserPin({
      userId: userCard.userId,
      pin: params.pin,
    });
  }

  private isValideHash(params: { hash: string; payloadStr: string }): boolean {
    const secret = process.env.PAYED_POS_CLIENT_SECRET ?? '--SECRET--';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(params.payloadStr)
      .digest('hex');

    return params.hash === hash;
  }

  private parseChannels(
    channels: ChargeProfileChannelsDto,
  ): ChargeProfileChannels {
    const profileChannels: ChargeProfileChannels = {};

    for (const chEntry of Object.entries(channels)) {
      if (!chEntry[1]) {
        continue;
      }

      const channelData = chEntry[1] as ChargeProfileChannelItemDto;
      if (channelData.flatFee && channelData.percentFee) {
        throw new AppInputException(
          'Only one of flat or percent fee is required',
        );
      }

      switch (chEntry[0]) {
        case 'debitCard':
          profileChannels[POS_PAYMENT_CHANNEL.DEBIT_CARD] = {
            name: POS_PAYMENT_CHANNEL.DEBIT_CARD,
            flatFee: channelData.flatFee,
            percentFee: channelData.percentFee,
          };
          break;
        case 'nfcCard':
          profileChannels[POS_PAYMENT_CHANNEL.NFC_CARD] = {
            name: POS_PAYMENT_CHANNEL.NFC_CARD,
            flatFee: channelData.flatFee,
            percentFee: channelData.percentFee,
          };
          break;
        case 'nubanTransfer':
          profileChannels[POS_PAYMENT_CHANNEL.NUBAN_INFLOW] = {
            name: POS_PAYMENT_CHANNEL.NUBAN_INFLOW,
            flatFee: channelData.flatFee,
            percentFee: channelData.percentFee,
          };
          break;
        case 'qrCode':
          profileChannels[POS_PAYMENT_CHANNEL.QRCODE] = {
            name: POS_PAYMENT_CHANNEL.QRCODE,
            flatFee: channelData.flatFee,
            percentFee: channelData.percentFee,
          };
          break;
        default:
          throw new AppInputException('Invalid channel name');
      }
    }

    return profileChannels;
  }
}
