/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Inject, Injectable } from '@nestjs/common';
import {
  AddOncollectTerminalDto,
  PayedChargeNfcCardResponseDto,
  PayedPosCardBalanceResponse,
  PayedPosOnboardBusinessDTO,
} from './dto';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { AppInputException } from 'src/core/exceptions';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { UserService } from 'src/domain/user/user.service';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import * as bcrypt from 'bcryptjs';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { PaymentMethod } from 'src/core/types/enums';
import QRCode from 'qrcode';
import { WalletTransactionService } from 'src/domain/wallet/wallet-transaction/wallet-transaction.service';
import { PosTerminalProfileRepository } from 'src/core/database/repositories/pos-profile.repo';
import { APP_REPOSITORIES } from 'src/core/constants';
import * as crypto from 'crypto';
import { PayedCardDebitedEvent } from 'src/core/events/payed-pos/PayedCardDebitedEvent.event';
import { SvixIntegrationEventBusService } from 'src/domain/notification/event/svix/svix-integration-event-bus.service';
import { PayedService } from 'src/domain/wallet/wallet-providers/payed/payed.service';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { RevstackOrganizationService } from '../revstack/organization/organization.service';
import { PayedOnecollectBusinessRepository } from 'src/core/database/repositories/payed-pos/onecollect-business.repo';
import { RevstackAppOrganizationRepository } from 'src/core/database/repositories/revstack/revstack-app-organization.repo';
import { RevstackAppUserRepository } from 'src/core/database/repositories/revstack/revstack-app-user.repo';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { PayedOnecollectTerminalRepository } from 'src/core/database/repositories/payed-pos/onecollect-terminal.repo';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { POS_OWNER_TYPE, QUEUED_POS_TRANSACTION_TYPE } from 'src/core/types/enums/pos.enums';
import { WalletRepository } from 'src/core/database/repositories/wallet.repo';
import { TransactionSessionService } from 'src/domain/wallet/transaction-session.service';
import { AsyncPosService } from 'src/domain/pos-terminal/async-pos/async-pos.service';
import { AccountService } from 'src/domain/ledger/account/account.service';
import { ResolvedPayedChargeNFCPayload } from 'src/domain/pos-terminal/async-pos/types.pos';

@Injectable()
export class PayedPosService {
  constructor(
    @Inject(APP_REPOSITORIES.POS_PROFILE)
    private readonly posProfileRepo: PosTerminalProfileRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly organizationRepo: OrganizationRepository,
    private readonly cardService: NfcCardsService,
    private readonly userService: UserService,
    private readonly transactionLimitService: TransactionLimitService,
    private readonly walletService: WalletService,
    private readonly walletTxService: WalletTransactionService,
    private readonly svixEventBusServcie: SvixIntegrationEventBusService,
    private readonly payedService: PayedService,
    private readonly orgService: RevstackOrganizationService,
    @Inject(APP_REPOSITORIES.PAYED_POS_ONECOLLECT_BUSINESS)
    private readonly posBusinessRepo: PayedOnecollectBusinessRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_ORGANIZATION)
    private readonly revstackOrgRepo: RevstackAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.REVSTACK_APP_USER)
    private readonly revstackUserRepo: RevstackAppUserRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    @Inject(APP_REPOSITORIES.PAYED_POS_ONECOLLECT_TERMINAL)
    private readonly payedPosTerminalRepo: PayedOnecollectTerminalRepository,
    @Inject(APP_REPOSITORIES.WALLET)
    private readonly walletRepo: WalletRepository,
    private readonly postTerminalService: PosTerminalService,
    private readonly transactionSessionService: TransactionSessionService,
    private readonly asyncPos: AsyncPosService,
    private readonly accountService: AccountService,
  ) {}
  async chargeNfcCard(params: {
    amount: number;
    cardPan: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel?: 'qrcode' | 'nfcard';
    // userId: string;
    hash: string;
    metaData?: Record<string, any>,
    sessionId: string,
  }): Promise<PayedChargeNfcCardResponseDto> {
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

    await this.transactionSessionService.validateSessionId({
      sessionId: params.sessionId,
      entityId: params.cardPan
    });

    try {
      if (params.amount <= 0) {
        throw new AppInputException('Amount cannot be <= 0!!!');
      }
  
      const userCard = await this.cardService.getCardByPan(params.cardPan);
  
      if (!userCard) {
        throw new AppInputException('Card Pan supplied does not exist!!!');
      }

      // This would verify if the card can be charged at this time, validates walletID, userID, status and organizationID
      const cardCharge = await this.cardService.verifyCardCanBeCharged(params.cardPan);

      if (cardCharge.charge !== true) {
        throw new AppInputException('Card cannot be charged at this time!!!');
      }

      userCard.walletId = userCard.walletId ?? cardCharge.walletId;
      userCard.userId = userCard.userId ?? cardCharge.userId;
      userCard.organizationId = userCard.organizationId ?? cardCharge.organizationId;
  
      // if (!userCard.walletId) {
      //   throw new AppInputException('Card is not linked to a wallet!!!');
      // }
  
      // if (!userCard.userId) {
      //   throw new AppInputException('Card is not assigned!!!');
      // }
  
      // if (!userCard.organizationId) {
      //   throw new AppInputException('Card not linked to any organization');
      // }
  
      // if (userCard.status !== CardStatus.ACTIVE) {
      //   throw new AppInputException('Card is not enabled!');
      // }
  
      let organization = await this.organizationRepo.findByPk(
        userCard.organizationId,
      );
      const user = await this.userService.findById(userCard.userId);
  
      if (!organization) {
        //check if its a revstack org
        const isRevstackOrg = await this.revstackOrgRepo.findOne({where: {id: userCard.organizationId}})
        if(isRevstackOrg){
          organization = await this.organizationRepo.findByPk(
            isRevstackOrg.organizationId,
          );
          if (!organization) throw new AppInputException('Invalid organization ID')
        } else throw new AppInputException('Invalid organization ID');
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
  
      const chargeAmount = 0;
  
      const walletLimit =
        await this.transactionLimitService.exceedsTransactionLimit({
          amount: params.amount - chargeAmount,
          walletId: userCard.walletId,
        });
  
      if (walletLimit.wallet) {
        throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
      }
  
      const limit = await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        cardId: userCard.id,
      });
  
      if (limit.card) {
        throw new AppInputException('Card Transaction Limit Exceeded!!!');
      }
  
      const outflowWallet = await this.walletService.getUserAccountByWalletId(
        userCard.walletId,
      );
  
      const profile = await this.posProfileRepo.findOne({
        where: {
          name: 'payed_pos_profile',
        },
      });
  
      if (!profile) {
        throw new AppInputException('Pos Profile not found');
      }
  
      const settlementAccount = profile.settlementAccount;
  
      if (!settlementAccount.walletId) {
        throw new AppInputException('Settlement Wallet not found');
      }
  
      const wallet = await this.walletService.getUserAccountByWalletId(
        settlementAccount.walletId,
      );
  
      const resp = await this.walletService.walletToWalletTransfer({
        toAccountNumber: wallet.accountNumber,
        fromAccountNumber: outflowWallet.accountNumber,
        amount: params.amount,
        memo: `Payed POS card transaction from -- ${params.cardPan}`,
        ownerId: outflowWallet.ownerId,
        organizationId: outflowWallet.organizationId,
        paymentMethod: PaymentMethod.CARD,
      });
  
      const tx = await this.walletTxService.getRawWalletTransactionById(
        resp.txId,
      );
  
      if (!tx) {
        throw new AppInputException('Unable to process card transaction');
      }
  
      tx.txMetaData = {
        payload: {
          ...params,
          transactionPin: undefined,
        },
        serviceChargeAmount: chargeAmount,
        discountApplied: 0,
      };
      tx.changed('txMetaData', true);
      await tx.save();
  
      const qrCodeUrl = await QRCode.toDataURL(
        `${params.eposTerminalId},${tx.id},${resp.txRef}`,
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
            organizationId:
              profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
                ? profile.ownerId
                : outflowWallet.organizationId,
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
  
        // try {
        //   await this.walletService.walletToWalletTransfer({
        //     toAccountNumber: outflowWallet.accountNumber,
        //     fromAccountNumber: wallet.accountNumber,
        //     amount: discountValue,
        //     memo: `Cashback of N${discountValue} to ${params.cardPan}`,
        //     ownerId: outflowWallet.ownerId,
        //     organizationId: outflowWallet.organizationId,
        //   });
        // } catch (e) {
        //   console.log(e);
        // }
      }
  
      // const tx = {
      //   shortTxRef: 'Tx-234343',
      // };
      // const resp = {
      //   successful: true,
      //   txRef: 'Ref-12345',
      // };
      // const qrCodeUrl = 'QR-12345';
  
      // TODO: send event here
      await this.sendWebhook({
        payload: new PayedCardDebitedEvent({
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
          metaData: params.metaData,
        }),
      });

      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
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

    } catch(e) {
      console.log(e);
      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
      
      throw e;
    }
  }

  async qChargeNfcCard(params: {
    amount: number;
    cardPan: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel?: 'qrcode' | 'nfcard';
    // userId: string;
    hash: string;
    metaData?: Record<string, any>,
    sessionId: string,
  }): Promise<PayedChargeNfcCardResponseDto> {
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

    await this.transactionSessionService.validateSessionId({
      sessionId: params.sessionId,
      entityId: params.cardPan
    });

    try {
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
  
      const chargeAmount = 0;
  
      const walletLimit =
        await this.transactionLimitService.exceedsTransactionLimit({
          amount: params.amount - chargeAmount,
          walletId: userCard.walletId,
        });
  
      if (walletLimit.wallet) {
        throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
      }
  
      const limit = await this.transactionLimitService.exceedsTransactionLimit({
        amount: params.amount - chargeAmount,
        cardId: userCard.id,
      });
  
      if (limit.card) {
        throw new AppInputException('Card Transaction Limit Exceeded!!!');
      }
  
      const outflowWallet = await this.walletService.getUserAccountByWalletId(
        userCard.walletId,
      );
  
      const profile = await this.posProfileRepo.findOne({
        where: {
          name: 'payed_pos_profile',
        },
      });
  
      if (!profile) {
        throw new AppInputException('Pos Profile not found');
      }
  
      const settlementAccount = profile.settlementAccount;
  
      if (!settlementAccount.walletId) {
        throw new AppInputException('Settlement Wallet not found');
      }

      const checkPayloadItems: ResolvedPayedChargeNFCPayload = {
        amount: params.amount,
        organizationId: profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
        ? profile.ownerId
        : outflowWallet.organizationId,
        profileId: profile.id,
        outflowAccountNumber: outflowWallet.accountNumber,
        outflowWalletId: outflowWallet.walletId,
        outflowWalletOwnerId: outflowWallet.ownerId,
        terminalId: params.eposTerminalId,
        cardPan: params.cardPan,
        clientPayload: {
          payload: {
            ...params,
            transactionPin: undefined,
          },
          serviceChargeAmount: chargeAmount,
          discountApplied: 0,
        },
        metaData: params.metaData,
        outflowOrganizationId: outflowWallet.organizationId,
        cardId: userCard.id,
        channel: params.channel,
        customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
        organizationName: organization.name,
        terminalSerialNumber: params.eposTerminalSerialNumber,
        outflowWalletNubanAccount: outflowWallet.walletProviders[0]?.providerAccountNumber ?? '',
        outflowWalletAccountName: outflowWallet.walletProviders[0]?.providerAccountName ?? '',
        settlementAccountWalletId: settlementAccount.walletId,
        chargeAmount,
        discountInPercent: params.discountInPercent,
        memo: `Queued NFC card transaction from -- ${params.cardPan}`
      }


      const qTx = await this.asyncPos.createQueuedTransaction({
        organizationId: outflowWallet.organizationId,
        organizationName: organization.name,
        terminalId: params.eposTerminalId,
        cardPan: params.cardPan,
        accountNumber: outflowWallet.accountNumber,
        amount: params.amount,
        sessionId: params.sessionId,
        memo: `Queued NFC card transaction from -- ${params.cardPan}`,
        transactionType: QUEUED_POS_TRANSACTION_TYPE.PAYED_POS_NFC_CHARGE,
        appId: 'payed_pos',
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
        memo: `Lien for NFC card transaction from -- ${params.cardPan}`
      });

      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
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
          discountAmount: Math.fround(
            (params.discountInPercent ?? 0) * params.amount * 0.01,
          ),
          date: new Date().toString(),
          channel: params.channel,
        },
      };

    } catch(e) {
      console.log(e);
      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
      
      throw e;
    }
  }

  async chargeNubanWallet(params: {
    amount: number;
    accountNumber: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel?: 'qrcode' | 'nfcard';
    hash: string;
    metaData?: Record<string, any>,
    sessionId: string;
  }): Promise<PayedChargeNfcCardResponseDto> {
    if (
      !this.isValideHash({
        hash: params.hash,
        payloadStr:
          params.amount +
          params.accountNumber +
          params.eposTerminalId +
          params.eposTerminalSerialNumber,
      })
    ) {
      throw new AppInputException('Invalid payload');
    }

    await this.transactionSessionService.validateSessionId({
      sessionId: params.sessionId,
      entityId: params.accountNumber
    });

    try {

      if (params.amount <= 0) {
        throw new AppInputException('Amount cannot be <= 0!!!');
      }
  
      const userWallet = await this.walletService.getUserAccountByProvider(params.accountNumber);
  
      const organization = await this.organizationRepo.findByPk(
        userWallet.organizationId,
      );
      const user = await this.userService.findById(userWallet.ownerId);
  
      if (!organization) {
        throw new AppInputException('Invalid organization ID');
      }
  
      if (!user) {
        throw new AppInputException('Invalid user ID');
      }
  
      const hashedPin = await this.userService.getUserHashedPin({
        userId: user.id,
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
  
      const chargeAmount = 0;
  
      const walletLimit =
        await this.transactionLimitService.exceedsTransactionLimit({
          amount: params.amount - chargeAmount,
          walletId: userWallet.walletId,
        });
  
      if (walletLimit.wallet) {
        throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
      }
  
      const outflowWallet = await this.walletService.getUserAccountByWalletId(
        userWallet.walletId,
      );
  
      const profile = await this.posProfileRepo.findOne({
        where: {
          name: 'payed_pos_profile',
        },
      });
  
      if (!profile) {
        throw new AppInputException('Pos Profile not found');
      }
  
      const settlementAccount = profile.settlementAccount;
  
      if (!settlementAccount.walletId) {
        throw new AppInputException('Settlement Wallet not found');
      }
  
      const wallet = await this.walletService.getUserAccountByWalletId(
        settlementAccount.walletId,
      );
  
      const resp = await this.walletService.walletToWalletTransfer({
        toAccountNumber: wallet.accountNumber,
        fromAccountNumber: outflowWallet.accountNumber,
        amount: params.amount,
        memo: `Payed POS Wallet-Debit transaction from -- ${params.accountNumber}`,
        ownerId: outflowWallet.ownerId,
        organizationId: outflowWallet.organizationId,
        paymentMethod: PaymentMethod.CARD,
      });
  
      const tx = await this.walletTxService.getRawWalletTransactionById(
        resp.txId,
      );
  
      if (!tx) {
        throw new AppInputException('Unable to process card transaction');
      }
  
      tx.txMetaData = {
        payload: {
          ...params,
          transactionPin: undefined,
        },
        serviceChargeAmount: chargeAmount,
        discountApplied: 0,
      };
      tx.changed('txMetaData', true);
      await tx.save();
  
      const qrCodeUrl = await QRCode.toDataURL(
        `${params.eposTerminalId},${tx.id},${resp.txRef}`,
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
            memo: `Cashback of N${discountValue} from ${params.accountNumber}`,
            ownerId: cashbackWallet.ownerId,
            organizationId:
              profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
                ? profile.ownerId
                : outflowWallet.organizationId,
          });
  
          await this.walletService.walletToWalletTransfer({
            toAccountNumber: outflowWallet.accountNumber,
            fromAccountNumber: cashbackWallet.accountNumber,
            amount: discountValue,
            memo: `Cashback of N${discountValue} to ${params.accountNumber}`,
            ownerId: outflowWallet.ownerId,
            organizationId: outflowWallet.organizationId,
          });
        } catch (e) {
          console.log(e);
        }
      }
  
      // TODO: send event here
      await this.sendWebhook({
        payload: new PayedCardDebitedEvent({
          transactionReference: tx.shortTxRef ?? '',
          cardReference: userWallet.walletId,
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
          metaData: params.metaData,
        }),
      });

      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
  
      return {
        isTransactionPinSet: true,
        transactionInfo: {
          transactionRef: resp.txRef,
          qrCode: qrCodeUrl,
          cardPan: params.accountNumber,
          amount: params.amount,
          accountNumber: outflowWallet.accountNumber,
          customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          organizationName: organization.name,
          discountAmount: discountValue,
          date: new Date().toString(),
          channel: params.channel,
        },
      };

    } catch(e) {
      console.log(e);
      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
      
      throw e;
    }
  }

  async qChargeNubanWallet(params: {
    amount: number;
    accountNumber: string;
    eposTerminalId: string;
    eposTerminalSerialNumber: string;
    memo?: string;
    transactionPin: string;
    discountInPercent?: number;
    channel?: 'qrcode' | 'nfcard';
    hash: string;
    metaData?: Record<string, any>,
    sessionId: string;
  }): Promise<PayedChargeNfcCardResponseDto> {
    if (
      !this.isValideHash({
        hash: params.hash,
        payloadStr:
          params.amount +
          params.accountNumber +
          params.eposTerminalId +
          params.eposTerminalSerialNumber,
      })
    ) {
      throw new AppInputException('Invalid payload');
    }

    await this.transactionSessionService.validateSessionId({
      sessionId: params.sessionId,
      entityId: params.accountNumber,
    });

    try {
      if (params.amount <= 0) {
        throw new AppInputException('Amount cannot be <= 0!!!');
      }
  
      // const userCard = await this.cardService.getCardByPan(params.cardPan);
      const userWallet = await this.walletService.getUserAccountByProvider(params.accountNumber);
  
      const organization = await this.organizationRepo.findByPk(
        userWallet.organizationId,
      );
      const user = await this.userService.findById(userWallet.ownerId);
  
      if (!organization) {
        throw new AppInputException('Invalid organization ID');
      }
  
      if (!user) {
        throw new AppInputException('Invalid user ID');
      }
  
      const hashedPin = await this.userService.getUserHashedPin({
        userId: userWallet.ownerId,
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
  
      const chargeAmount = 0;
  
      const walletLimit =
        await this.transactionLimitService.exceedsTransactionLimit({
          amount: params.amount - chargeAmount,
          walletId: userWallet.walletId,
        });
  
      if (walletLimit.wallet) {
        throw new AppInputException('Wallet Transaction Limit Exceeded!!!');
      }
  
  
      const outflowWallet = await this.walletService.getUserAccountByWalletId(
        userWallet.walletId,
      );
  
      const profile = await this.posProfileRepo.findOne({
        where: {
          name: 'payed_pos_profile',
        },
      });
  
      if (!profile) {
        throw new AppInputException('Pos Profile not found');
      }
  
      const settlementAccount = profile.settlementAccount;
  
      if (!settlementAccount.walletId) {
        throw new AppInputException('Settlement Wallet not found');
      }

      const checkPayloadItems: ResolvedPayedChargeNFCPayload = {
        amount: params.amount,
        organizationId: profile.ownerType === POS_OWNER_TYPE.ORGANIZATION
        ? profile.ownerId
        : outflowWallet.organizationId,
        profileId: profile.id,
        outflowAccountNumber: outflowWallet.accountNumber,
        outflowWalletId: outflowWallet.walletId,
        outflowWalletOwnerId: outflowWallet.ownerId,
        terminalId: params.eposTerminalId,
        cardPan: params.accountNumber,
        clientPayload: {
          payload: {
            ...params,
            transactionPin: undefined,
          },
          serviceChargeAmount: chargeAmount,
          discountApplied: 0,
        },
        metaData: params.metaData,
        outflowOrganizationId: outflowWallet.organizationId,
        cardId: userWallet.walletId,
        channel: params.channel,
        customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
        organizationName: organization.name,
        terminalSerialNumber: params.eposTerminalSerialNumber,
        outflowWalletNubanAccount: outflowWallet.walletProviders[0]?.providerAccountNumber ?? '',
        outflowWalletAccountName: outflowWallet.walletProviders[0]?.providerAccountName ?? '',
        settlementAccountWalletId: settlementAccount.walletId,
        chargeAmount,
        discountInPercent: params.discountInPercent,
        memo: `Queued Payed POS Wallet-Debit transaction from -- ${params.accountNumber}`
      }


      const qTx = await this.asyncPos.createQueuedTransaction({
        organizationId: outflowWallet.organizationId,
        organizationName: organization.name,
        terminalId: params.eposTerminalId,
        cardPan: params.accountNumber,
        accountNumber: outflowWallet.accountNumber,
        amount: params.amount,
        sessionId: params.sessionId,
        memo: `Queued Payed POS Wallet-Debit transaction from -- ${params.accountNumber}`,
        transactionType: QUEUED_POS_TRANSACTION_TYPE.PAYED_POS_CHARGE_NUBAN,
        appId: 'payed_pos',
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
        memo: `Lien Payed POS Wallet-Debit transaction from -- ${params.accountNumber}`
      });

      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
  
      return {
        isTransactionPinSet: true,
        transactionInfo: {
          transactionRef: qTx.shortId,
          qrCode: qrCodeUrl,
          cardPan: params.accountNumber,
          amount: params.amount,
          accountNumber: outflowWallet.accountNumber,
          customerName: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
          organizationName: organization.name,
          discountAmount: Math.fround(
            (params.discountInPercent ?? 0) * params.amount * 0.01,
          ),
          date: new Date().toString(),
          channel: params.channel,
        },
      };

    } catch(e) {
      console.log(e);
      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
      
      throw e;
    }
  }

  async settlePayedPosTransactions(): Promise<void> {
    const profile = await this.posProfileRepo.findOne({
      where: {
        name: 'payed_pos_profile',
      },
    });

    if (!profile) {
      throw new AppInputException('Pos Profile not found');
    }

    const settlementAccount = profile.settlementAccount;

    if (!settlementAccount.walletId || !settlementAccount.external) {
      // throw new AppInputException('External settlement incomplete');
      console.log('External settlement incomplete');
      return;
    }

    const wallet = await this.walletService.getUserAccountByWalletId(
      settlementAccount.walletId,
    );

    if (Number(wallet.balance) < 10) {
      console.log('Amount too small');
      return;
    }

    await this.payedService.initiateExternalBankTransfer({
      amount: Number(wallet.balance),
      fromWalletAccountNumber: wallet.accountNumber,
      accountName: settlementAccount.external.accountName,
      toExternalAccountNumber: settlementAccount.external.accountNumber,
      bankCode: settlementAccount.external.bankCode,
      bankName: settlementAccount.external.bankName,
      organizationId: wallet.organizationId,
      memo: 'Settlement for Card Transactions',
      ownerId: wallet.ownerId,
    });
  }

  async onboardBusiness(params: PayedPosOnboardBusinessDTO) {
    const organization = await this.orgService.onboardOrganization(params);
    const revstackOrg = await this.revstackOrgRepo.findByPk(organization.id);
    const revstackUser = await this.revstackUserRepo.findByPk(
      revstackOrg?.revstackUserId,
    );
    const pos = await this.posBusinessRepo.create({
      revstackOrganizationId: organization.id,
      name: organization.name,
      organizationId: revstackOrg?.organizationId,
      ownerId: revstackUser?.userId,
      revstackUserId: revstackUser?.id,
    });
    return pos;
  }

  async addOnecollectTerminal(params: AddOncollectTerminalDto) {
    const revstackOrg = await this.revstackOrgRepo.findByPk(
      params.revstackOrganizationId,
    );
    if (!revstackOrg)
      throw new AppInputException('Revstack organization does not exists.');
    const org = await this.organizationRepo.findByPk(params.organizationId);
    if (!org) throw new AppInputException('Organization does not exists.');
    const terminal = await this.posTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });
    if (!terminal)
      throw new AppInputException('POS Terminal ID does not exists.');

    let response = await this.payedPosTerminalRepo.findOne({
      where: {
        terminalId: params.terminalId,
      },
    });

    if (!response) {
      response = await this.payedPosTerminalRepo.create({
        terminalId: params.terminalId,
        serialNumber: params.serialNumber,
        organizationId: params.organizationId,
        revstackOrganizationId: params.revstackOrganizationId,
      });
    }
    return response;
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

    await this.postTerminalService.setUserPin({
      userId: userCard.userId,
      pin: params.pin,
    });
  }

  // async reslolveAccountName(
  //   params: AccountNameResolutionDto,
  // ): Promise<AccountNameResolutionResponseDto> {
  //   try {
  //     const wallet = await this.walletService.getUserAccountByProvider(
  //       params.AccountNumber,
  //     );

  //     return {
  //       SessionID: params.SessionID,
  //       DestinationInstitutionCode: params.DestinationInstitutionCode,
  //       ChannelCode: params.ChannelCode,
  //       AccountNumber: params.AccountNumber,
  //       AccountName: wallet.accountName ?? '',
  //       BankVerificationNumber: '1234567890',
  //       KYCLevel: '1',
  //       ResponseCode: '00',
  //     };
  //   } catch (e) {
  //     console.log(e);

  //     return {
  //       SessionID: params.SessionID,
  //       DestinationInstitutionCode: params.DestinationInstitutionCode,
  //       ChannelCode: params.ChannelCode,
  //       AccountNumber: params.AccountNumber,
  //       AccountName: '',
  //       BankVerificationNumber: '-',
  //       KYCLevel: '-',
  //       ResponseCode: '04',
  //     };
  //   }
  // }

  async getCardBalance(cardPan: string): Promise<PayedPosCardBalanceResponse> {
    const card = await this.cardService.getCardByPan(cardPan);
    if (!card) throw new AppInputException('Invalid Card Pan!');
    const walletId: any = card.walletId;
    const walletInfo = await this.walletService.getUserAccountByWalletId(
      walletId,
    );
    const user = await this.userService.findUserById(walletInfo.ownerId);

    const fullName = [
      user.firstName ?? '',
      user.middleName ?? '',
      user.lastName ?? '',
    ]
      .filter((e) => e !== '')
      .join(' ')
      .trim();

    const date = new Date();

    const response: PayedPosCardBalanceResponse = {
      balance: Number(walletInfo.balance),
      cardNumber: cardPan,
      accountNumber: walletInfo.accountNumber,
      customerName: fullName,
      date: date.toISOString(),
    };

    return response;
  }

  private async sendWebhook(params: {
    payload: PayedCardDebitedEvent;
  }): Promise<void> {
    const strPayload = JSON.stringify(params.payload);
    const secret = process.env.PAYED_WEBHOOK_SECRET ?? '-----';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(strPayload)
      .digest('hex');

    const evt = new PayedCardDebitedEvent({
      ...params.payload,
      hash,
    });
    await this.svixEventBusServcie.publish(evt, 'payed');
  }

  private isValideHash(params: { hash: string; payloadStr: string }): boolean {
    const secret = process.env.PAYED_POS_CLIENT_SECRET ?? '--SECRET--';
    const hash = crypto
      .createHmac('sha256', secret)
      .update(params.payloadStr)
      .digest('hex');

    return params.hash === hash;
  }
}
