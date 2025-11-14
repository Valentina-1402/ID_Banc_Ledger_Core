import { Injectable } from '@nestjs/common';
import { TransactionLimitService } from 'src/domain/transaction-limit/transaction-limit.service';
import {
  AssignCardToCustomerDto,
  GetNfcCardsResponse,
  SetCustomerCardTransactionLimitDTO,
} from '../dto/card.dto';
import { TransactionLimitType } from 'src/core/types/enums/transaction-limit.enum';
import { AppInputException } from 'src/core/exceptions';
import { UserService } from 'src/domain/user/user.service';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
import { WalletService } from 'src/domain/wallet/wallet.service';
import { IWallet } from 'src/core/types/models/wallet.representation';

@Injectable()
export class CustomerAppCardsService {
  constructor(
    private readonly walletService: WalletService,
    private readonly cardService: NfcCardsService,
    private readonly nfcCardService: NfcCardsService,
    private readonly userService: UserService,
    private readonly transactionLimitsService: TransactionLimitService,
  ) {}

  async setTransactionLimit(params: SetCustomerCardTransactionLimitDTO) {
    const card = await this.cardService.getCardById(params.cardId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    const response = await this.transactionLimitsService.setTransactionLimit({
      type: TransactionLimitType.CARD_TRANSACTION_LIMIT,
      ...params,
      targetId: card.id,
    });

    return response;
  }

  async blockCard(userId: string, cardId: string) {
    const card = await this.cardService.getCardById(cardId);

    if (!card) throw new AppInputException('Card is invalid or does not exist');

    const response = await this.cardService.blockCard(card.id, userId);

    return response;
  }

  async getAllNfcCards(userId: string) {
    let wallets!: IWallet[];
    let wallet: IWallet;
    let nfcCards!: GetNfcCardsResponse[];
    const user = await this.userService.findById(userId);

    if (!user) throw new AppInputException('User not found!');

    const nfcCardsResponse = await this.nfcCardService.getUserCards(user.id);

    for (const cards of nfcCardsResponse) {
      wallet = await this.walletService.getUserAccountByWalletId(
        cards.walletId ?? '',
      );

      wallets.push(wallet);
    }

    for (const card of nfcCardsResponse) {
      for (const wallet of wallets) {
        if (card.walletId === wallet.walletId) {
          const nfcCard = {
            cardId: card.id,
            organizationId: card.organizationId,
            organizationName: card.organization?.name,
            walletId: wallet.walletId,
            walletBalance: Number(wallet.balance),
            customerName: `${card.user?.firstName} ${card.user?.lastName}`,
          };

          nfcCards.push(nfcCard);
        }
      }
    }

    return nfcCards;
  }

  async assignCustomerCard(params: AssignCardToCustomerDto) {
    const card = await this.cardService.getUnassignedCardByPan(params.cardPan);

    if (card.organizationId !== params.organizationId)
      throw new AppInputException('Card not issued by the organization');

    await this.cardService.assignCardToUser({
      userId: params.userId,
      cardId: card.id,
      walletId: params.walletId,
      organizationId: params.organizationId,
    });

    return {
      firstName: card.user?.firstName,
      lastName: card.user?.lastName,
      email: card.user?.emailAddress,
      phoneNo: card.user?.phoneNumber,
      cardPan: params.cardPan,
    };
  }
}
