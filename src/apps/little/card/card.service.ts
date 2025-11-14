import { Inject, Injectable } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import { LittleNfcCardRepository } from 'src/core/database/repositories/little/little-app-card.repo';
import { LittleAppUserRepository } from 'src/core/database/repositories/little/little-app-user.repo';
import { AppInputException } from 'src/core/exceptions';
import { CardStatus } from 'src/core/types/enums/cards.enums';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { PosTerminalService } from 'src/domain/pos-terminal/pos-terminal.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import * as bcrypt from 'bcryptjs';
import { UserService } from 'src/domain/user/user.service';
import { PosTransactionService } from 'src/domain/pos-terminal/pos-transaction/pos-transaction.service';
import { LittleWalletDto } from '../dto/wallet.dto';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import { LittleAppOrganizationRepository } from 'src/core/database/repositories/little/little-app-organization.repo';
import { ChargeNfcCardResponseDto } from '../dto/card.dto';
import { CacheService } from 'src/core/services/cache.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PosTerminalRepository } from 'src/core/database/repositories/pos-terminal.repo';
import { TransactionLimitResponse } from 'src/domain/wallet/dto/wallet.dto';
import { TransactionSessionService } from 'src/domain/wallet/transaction-session.service';
import { LITTLE_APP_USER_ROLE } from 'src/core/types/enums/little.app.enums';
import { QUEUED_POS_TRANSACTION_TYPE } from 'src/core/types/enums/pos.enums';

@Injectable()
export class CardService {
  constructor(
    @Inject(APP_REPOSITORIES.LITTLE_APP_USER)
    private readonly littleUserRepo: LittleAppUserRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_CARD)
    private readonly littleAppCardRepo: LittleNfcCardRepository,
    @Inject(APP_REPOSITORIES.LITTLE_APP_ORGANIZATION)
    private readonly littleOrgRepo: LittleAppOrganizationRepository,
    @Inject(APP_REPOSITORIES.POS_TERMINAL)
    private readonly posTerminalRepo: PosTerminalRepository,
    private readonly cardService: NfcCardsService,
    private readonly walletService: WalletService,
    private readonly posTerminalService: PosTerminalService,
    private readonly posTransactionService: PosTransactionService,
    private readonly userService: UserService,
    private readonly transactionLimitService: TransactionLimitService,
    private eventEmitter: EventEmitter2,
    private readonly redisService: CacheService,
    private readonly transactionSessionService: TransactionSessionService
  ) {}
  async connectCardToChild(params: {
    cardPan: string;
    walletId: string;
    userId: string;
    organizationId: string;
  }): Promise<void> {
    const littleChild = await this.littleUserRepo.findOne({
      where: {
        userId: params.userId,
        userRole: LITTLE_APP_USER_ROLE.CHILD,
      },
    });

    if (!littleChild) throw new AppInputException('Invalid little child.');

    await this.connectCardToLittleUser(params);
  }

  async connectCardToStaff(params: {
    cardPan: string;
    walletId: string;
    userId: string;
    organizationId: string;
  }): Promise<void> {

    const littleStaff = await this.littleUserRepo.findOne({
      where: {
        userId: params.userId,
        userRole: LITTLE_APP_USER_ROLE.STAFF,
      },
    });

    if (!littleStaff) throw new AppInputException('Invalid little staff.');

    await this.connectCardToLittleUser(params);
  }

  async removeCardFromChild(params: {
    cardId: string;
    userId: string;
  }): Promise<void> {
    // const littleUser = await this.littleUserRepo.findOne({
    //   where: {
    //     id: params.littleUserId,
    //   },
    // });

    // if (!littleUser) {
    //   throw new AppInputException('Invalid little user ID');
    // }

    const card = await this.cardService.getCardById(params.cardId);

    if (!card) {
      throw new AppInputException('Invalid card');
    }

    if (!card.walletId || !card.userId) {
      throw new AppInputException('Card not assigned!!!');
    }

    // if (card.userId !== littleUser.userId) {
    //   throw new AppInputException('Card not assigned to given little user!!!');
    // }

    await this.cardService.unAssignCardFromUser({
      userId: params.userId,
      cardId: params.cardId,
    });

    // cardAssigned.littleUserId = undefined;
    // cardAssigned.walletId = undefined;
    // await cardAssigned.save();
  }

  async getUserCard(littleUserId: string): Promise<
    | {
        id: string;
        cardPan: string;
        cardStatus: string;
        serialNumber?: string;
        cardWallet: LittleWalletDto;
      }
    | undefined
  > {
    const littleUser = await this.littleUserRepo.findByPk(littleUserId);

    if (!littleUser) {
      throw new AppInputException('Invalid little user ID');
    }

    const cards = await this.cardService.listCardsByOwnerId(littleUser.userId);

    if (!cards[0]) {
      // throw new AppInputException('Invalid card ID!!!');
      return;
    }

    const card = cards[0];
    const walletId = card.walletId ?? '';

    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    return {
      id: card.id,
      cardPan: card.pan,
      cardStatus: card.status,
      serialNumber: card.serialNumber,
      cardWallet: {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        organizationId: wallet.organizationId,
        littleWalletId: '',
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
      },
    };
  }

  async getUserCardWithoutWallet(littleUserId: string): Promise<{
    id: string;
    cardPan: string;
    serialNumber?: string;
    cardWalletId: string;
  }> {
    // const userCard = await this.littleAppCardRepo.findOne({
    //   where: {
    //     littleUserId,
    //   },
    // });
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleUserId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('Invalid little user!!!');
    }

    const userCards = await this.cardService.listCardsByOwnerId(
      littleUser.userId,
    );
    const card = userCards[0];

    if (!card) {
      throw new AppInputException('User does not have little card!!!');
    }

    // const card = await this.cardService.getCardById(userCard.cardId);

    // if (!card) {
    //   throw new AppInputException('Invalid card ID!!!');
    // }

    const walletId = card.walletId ?? '';

    return {
      id: card.id,
      cardPan: card.pan,
      serialNumber: card.serialNumber,
      cardWalletId: walletId,
    };
  }

  async getCardInfoByPan(cardPan: string): Promise<{
    id: string;
    cardPan: string;
    cardStatus: string;
    serialNumber?: string;
    cardLimit?: TransactionLimitResponse;
    walletLimit?: TransactionLimitResponse;
    userId?: string;
    cardWallet: LittleWalletDto;
  }> {
    const card = await this.cardService.getCardByPan(cardPan);

    if (!card) {
      throw new AppInputException('Invalid Card pan');
    }

    const walletId = card.walletId ?? '';

    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    const {walletLimit, cardLimit} = await this.walletService.getCardOrWalletTransactionLimit({
      cardId: card.id,
      walletId: walletId,
    });
 
    return {
      id: card.id,
      cardPan: card.pan,
      serialNumber: card.serialNumber,
      cardStatus: card.status,
      userId: card.userId,
      walletLimit, 
      cardLimit,
      cardWallet: {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        organizationId: wallet.organizationId,
        littleWalletId: '',
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
      },
    };
  }

  async getCardInfoByNubanAccountNumber(accountNumber: string): Promise<{
    id: string;
    cardPan: string;
    cardStatus: string;
    serialNumber?: string;
    userId?: string;
    cardWallet: LittleWalletDto;
    cardLimit?: TransactionLimitResponse;
    walletLimit?: TransactionLimitResponse;
  }> {
    const userAccount = await this.walletService.getUserAccountByProvider(
      accountNumber,
    );

    const cards = await this.cardService.getActiveCards(userAccount.ownerId);

    if (!cards[0]) {
      throw new AppInputException('User does not have active card');
    }

    const card = cards[0];

    const walletId = card.walletId ?? '';

    const wallet = await this.walletService.getUserAccountByWalletId(walletId);

    const {walletLimit, cardLimit} = await this.walletService.getCardOrWalletTransactionLimit({
      cardId: card.id,
      walletId: walletId,
    });

    return {
      id: card.id,
      cardPan: card.pan,
      serialNumber: card.serialNumber,
      cardStatus: card.status,
      userId: card.userId,
      walletLimit, 
      cardLimit,
      cardWallet: {
        accountNumber: wallet.accountNumber,
        nubanAccountNumber: wallet.walletProviders[0]?.providerAccountNumber,
        walletId: wallet.walletId,
        organizationId: wallet.organizationId,
        littleWalletId: '',
        accountName: wallet.accountName,
        balance: Number(wallet.balance),
        ownerId: wallet.ownerId,
      },
    };
  }

  async blockLittleUserCard(littleUserId: string): Promise<void> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleUserId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('Invalid little user');
    }

    const userCards = await this.cardService.listCardsByOwnerId(
      littleUser.userId,
    );
    const userCard = userCards[0];

    if (!userCard) {
      throw new AppInputException('Invalid user card');
    }

    await this.cardService.blockCard(userCard.id, littleUser.userId);

    this.eventEmitter.emit('little.card.block', {
      littleUserId,
    });
  }

  async unblockLittleUserCard(littleUserId: string): Promise<void> {
    const littleUser = await this.littleUserRepo.findOne({
      where: {
        id: littleUserId,
      },
    });

    if (!littleUser) {
      throw new AppInputException('Invalid little user');
    }

    const userCards = await this.cardService.listCardsByOwnerId(
      littleUser.userId,
    );
    const userCard = userCards[0];

    if (!userCard) {
      throw new AppInputException('Invalid user card');
    }

    await this.cardService.unblockCard(userCard.id, littleUser.userId);

    this.eventEmitter.emit('little.card.unblock', {
      littleUserId,
    });
  }

  async chargeNfcCard(params: {
    amount: number;
    cardId: string;
    eposTerminalId: string;
    memo?: string;
    transactionPin: string;
    userId: string;
    sessionId: string;
  }, queued = false): Promise<ChargeNfcCardResponseDto> {
    if (!(await this.redisService.userShouldTransact(params.cardId))) {
      throw new AppInputException('Card should transact after 5 minute!!!');
    }

    const userCard = await this.cardService.getCardById(params.cardId);

    if (!userCard) {
      throw new AppInputException('Card ID supplied is not a little card!!!');
    }

    if (!userCard.walletId) {
      throw new AppInputException('Little user card not linked to a wallet!!!');
    }

    if (!userCard.userId) {
      throw new AppInputException('Card is not assigned!!!');
    }

    if (userCard.status !== CardStatus.ACTIVE) {
      throw new AppInputException('Card is not enabled!');
    }

    // REMARK: check session id
    await this.transactionSessionService.validateSessionId({
      sessionId: params.sessionId,
      entityId: userCard.pan
    });

    try {

      const littleUser = await this.littleUserRepo.findOne({
        where: {
          // id: userCard.littleUserId,
          userId: userCard.userId,
        },
      });
  
      if (!littleUser) {
        // throw new AppInputException('Invalid little User!!!');
        this.eventEmitter.emit('little.add.user', {
          userId: userCard.userId,
          organizationId: userCard.organizationId,
        });
      }
  
      // if (params.userId !== littleUser.userId) {
      //   throw new AppInputException('Card owner userId mismatch!!!');
      // }
  
      const hashedPin = await this.userService.getUserHashedPin({
        userId: userCard.userId,
        pin: params.transactionPin,
      });
  
      if (!hashedPin) throw new AppInputException('user pin not found');
  
      const isValidPin = bcrypt.compareSync(params.transactionPin, hashedPin);
  
      if (!isValidPin) {
        throw new AppInputException('Invalid transaction PIN!!!');
      }
  
      const posTerminalOrganization =
        await this.posTerminalService.getPosTerminalOrganization(
          params.eposTerminalId,
        );
  
      if (!posTerminalOrganization) {
        throw new AppInputException(
          'Pos terminal must belong to an organization!!!',
        );
      }
  
      // const isOrganizationMember =
      //   await this.organizationMembershipService.isOrganizationMember(
      //     posTerminalOrganization,
      //     params.userId,
      //   );
  
      // if (!isOrganizationMember) {
      //   throw new AppInputException(
      //     'User must be a member of the POS organization!!!',
      //   );
      // }
  
      const chargeAmount = await this.walletService.getServiceChargeAmount({
        txAmount: params.amount,
        serviceChargeName: 'little_app_nfc_charge',
      });
  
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

      const pload = {
        terminalId: params.eposTerminalId,
        cardPan: userCard.pan,
        amount: params.amount,
        outflowWalletId: userCard.walletId,
        payload: params,
        paymentProcessorName: 'little_app_nfc_processor',
        serviceCharge: {
          serviceChargeName: 'little_app_nfc_charge',
        },
      };
      let resp: any;
  
      if(queued) {
        resp = await this.posTransactionService.qhandleNfcCardTransaction({
          ...pload,
          organizationName: '',
          queuedTxType: QUEUED_POS_TRANSACTION_TYPE.LITTLE_APP_NFC_CHARGE,
        });
      } else {
        resp = await this.posTransactionService.handleNfcCardTransaction(pload);
      }
      
  
      if (userCard) {
        const posTerminal = await this.posTerminalRepo.findOne({
          where: {
            terminalId: params.eposTerminalId,
          },
        });
  
        if (posTerminal) {
          this.eventEmitter.emit('little.card.charge', {
            userId: userCard.userId,
            walletId: userCard.walletId,
            terminalName: posTerminal.name,
            organizationId: userCard.organizationId,
            amount: params.amount,
          });
        }
      }
  
      await this.redisService.preventUserFromTransactingForAMoment(params.cardId);

      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
  
      return {
        transactionRef: resp.walletTxRef,
        qrCode: resp.qrCodeUrl,
      };

    } catch(e) {
      console.log(e);
      await this.transactionSessionService.closeSession({
        sessionId: params.sessionId,
      });
      
      throw e;
    }
  }

  private async connectCardToLittleUser(params: {
    cardPan: string;
    walletId: string;
    userId: string;
    organizationId: string;
  }) {
    const card = await this.cardService.getCardByPan(params.cardPan);

    if (!card) {
      throw new AppInputException('Invalid card');
    }

    if (card.walletId && card.userId) {
      throw new AppInputException('Card already assigned!!!');
    }

    const userCards = await this.cardService.getActiveCards(params.userId);

    if (userCards.length > 0) {
      for (const userCard of userCards) {
        userCard.status = CardStatus.INACTIVE;
        await userCard.save();
      }
    }

    await this.cardService.assignCardToUser({
      userId: params.userId,
      walletId: params.walletId,
      cardId: card.id,
      organizationId: params.organizationId,
    });
  }
}
