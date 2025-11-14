/* eslint-disable @typescript-eslint/no-explicit-any */
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
import { sequelizeFactory } from 'src/core/database/util';
import { AppInputException } from 'src/core/exceptions';
import { CardStatus, ICard } from 'src/core/types/enums/cards.enums';
import { v1 as uuidV1 } from 'uuid';
import { CreateNfcCardDto, UserNfcCardInfo } from './dtos';
import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { OrganizationRepository } from 'src/core/database/repositories/organization.repo';
import { UserRepository } from 'src/core/database/repositories/user.repo';
import { WalletService } from '../wallet/wallet.service';
import { AppCardSchemeRepository } from 'src/core/database/repositories/app-card-scheme.repo';

@Injectable()
export class NfcCardsService {
  constructor(
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    @Inject(APP_REPOSITORIES.ORGANIZATION)
    private readonly orgRepository: OrganizationRepository,
    @Inject(APP_REPOSITORIES.USER)
    private readonly userRepository: UserRepository,
    @Inject(APP_REPOSITORIES.APP_CARD_SCHEME)
    private readonly appCardSchemeRepository: AppCardSchemeRepository,
    private readonly walletService: WalletService,
  ) {}

  private sequelize = sequelizeFactory();

  async checkExistingCard({
    pan,
    serialNumber,
    expiryMonth,
    expiryYear,
  }: {
    pan: string;
    serialNumber: string;
    expiryMonth: string;
    expiryYear: string;
  }) {
    const card = await this.nfcCardRepository.findOne({
      where: {
        [Op.or]: [{ pan }, { serialNumber }],
      },
    });

    if (card)
      throw new BadRequestException('Card with this pan already exists');

    const month = parseInt(expiryMonth);
    const year = parseInt(expiryYear);
    if (month < 1 || month > 12 || month <= new Date().getMonth() + 1) {
      throw new BadRequestException('Invalid expiry month');
    }
    if (year < new Date().getFullYear()) {
      throw new BadRequestException('Invalid expiry year');
    }
  }

  async createCard(params: CreateNfcCardDto) {
    const card = await this.nfcCardRepository.create({
      ...params,
    });

    return card;
  }

  async createCards(params: Omit<ICard, 'id' | 'createdAt' | 'updatedAt'>[]) {
    const cardData = params.map(async (card) => {
      await this.checkExistingCard({
        pan: card.pan,
        serialNumber: card.serialNumber,
        expiryMonth: card.expiryMonth,
        expiryYear: card.expiryYear,
      });
      return {
        ...card,
        id: uuidV1(),
      };
    });
    const processedData = await Promise.all(cardData);
    const transaction = await this.sequelize.transaction();
    const cards = await this.nfcCardRepository.bulkCreate(processedData, {
      transaction,
    });
    return cards;
  }

  async getCardById(id: string) {
    console.log(id);
    const card = await this.nfcCardRepository.findOne({
      where: { id },
    });

    const card2 = await this.nfcCardRepository
      .query({
        pageNumber: 1,
        pageSize: 1,
        filter: {
          id,
        },
      })
      .execute();

    console.log(card, card2.list[0].data);

    return card;
  }

  async getCardByPan(pan: string) {
    const card = await this.nfcCardRepository.findOne({ where: { pan } });

    return card;
  }

  async cardIsAssignedToUser(cardId: string) {
    const card = await this.nfcCardRepository.findOne({
      where: { id: cardId },
    });

    if (!card) {
      throw new AppInputException('Invalid card ID');
    }

    if (card.userId && card.walletId) {
      return true;
    } else {
      return false;
    }
  }

  async getUnassignedCardByPan(pan: string) {
    const card = await this.getCardByPan(pan);

    if (!card) throw new AppInputException('Card pan does not exists');

    const assigned = await this.cardIsAssignedToUser(card.id);

    if (assigned) throw new AppInputException('Card assigned to a user.');

    return card;
  }

  async assignCardToUser(params: {
    userId: string;
    cardId: string;
    walletId: string;
    organizationId: string;
  }): Promise<void> {
    const card = await this.nfcCardRepository.findOne({
      where: { id: params.cardId },
    });

    if (!card) {
      throw new AppInputException('Invalid Card ID!!!');
    }

    if (await this.cardIsAssignedToUser(params.cardId)) {
      throw new AppInputException('Card already assigned to a user!!!');
    }

    card.userId = params.userId;
    card.walletId = params.walletId;
    card.organizationId = params.organizationId;
    card.dateAssigned = new Date().toISOString();
    card.status = CardStatus.ACTIVE;

    await card.save();
  }

  async linkCardToOrganization(cardId: string, organizationId: string){
    const card = await this.nfcCardRepository.findOne({
      where: { id: cardId },
    });

    if (!card) {
      throw new AppInputException('Invalid Card ID!!!');
    }

    if (card.organizationId) {
      throw new AppInputException("card ia already issued to an organization");
    }
    card.organizationId = organizationId;
    await card.save()
  }

  async listCardsByOwnerId(ownerId: string): Promise<NfcCardsModel[]> {
    return this.nfcCardRepository.findAll({
      where: {
        userId: ownerId,
      },
    });
  }

  async listUserNfcCards(ownerId: string): Promise<UserNfcCardInfo[]> {
    const userCards = await this.nfcCardRepository.findAll({
      where: {
        userId: ownerId,
      },
    });

    const userNfcCardsInfo: UserNfcCardInfo[] = [];

    for (const card of userCards) {
      if (!card.organizationId || !card.walletId) {
        continue;
      }

      const user = await this.userRepository.findByPk(card.userId);
      const organization = await this.orgRepository.findByPk(
        card.organizationId,
      );
      const wallet = await this.walletService.getUserAccountByWalletId(
        card.walletId,
      );

      userNfcCardsInfo.push({
        organizationId: card.organizationId,
        organizationName: organization?.name ?? '',
        ownerId: card.userId ?? '',
        ownerEmail: user?.emailAddress,
        ownerName: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`,
        walletBalance: Number(wallet.balance),
        walletId: wallet.walletId,
        cardId: card.id,
        cardPan: card.pan,
        status: wallet.status,
        cardScheme: card.scheme ?? '',
        dateAssigned: card.dateAssigned ?? '',
        accountName: wallet.walletProviders[0]?.providerAccountName,
        accountNumber: wallet.walletProviders[0]?.providerAccountNumber,
      });
    }

    return userNfcCardsInfo;
  }

  async unAssignCardFromUser(params: {
    userId: string;
    cardId: string;
  }): Promise<void> {
    const card = await this.nfcCardRepository.findOne({
      where: { id: params.cardId },
    });

    if (!card) {
      throw new AppInputException('Invalid Card ID!!!');
    }

    if (card.userId !== params.userId) {
      throw new AppInputException('Card not assigned to given user!!!');
    }

    // card.userId = undefined;
    // card.walletId = undefined;
    // card.organizationId = undefined;

    card.set('userId', null);
    card.set('walletId', null);
    card.set('organizationId', card.organizationId ?? null);
    card.status = CardStatus.UNASSIGNED;

    await card.save();
  }

  async getCardBySerialNumber(serialNumber: string) {
    const card = await this.nfcCardRepository.findOne({
      where: { serialNumber },
    });

    return card;
  }

  async getUserCards(userId: string) {
    const cards = await this.nfcCardRepository.findAll({ where: { userId } });

    return cards;
  }

  async getActiveCards(userId: string) {
    const cards = await this.nfcCardRepository.findAll({
      where: { userId, status: CardStatus.ACTIVE },
    });

    return cards;
  }

  async blockCard(id: string, userId: string) {
    const card = await this.nfcCardRepository.findOne({
      where: { id, userId },
    });

    if (!card) {
      throw new Error('Card not found');
    }

    const blockedCard = await card.update({ status: CardStatus.BLOCKED });

    return blockedCard;
  }

  async unblockCard(id: string, userId: string) {
    const card = await this.nfcCardRepository.findOne({
      where: { id, userId },
    });

    if (!card) {
      throw new Error('Card not found');
    }

    const unblockedCard = await card.update({ status: CardStatus.ACTIVE });

    return unblockedCard;
  }

  async listAllNfcCards(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<NfcCardsModel>> {
    if (params.queryInput.filterWithJoin) {
      return await this.nfcCardRepository
        .query({
          filter: params.queryInput.filterWithJoin.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .join(params.queryInput.filterWithJoin)
        .execute();
    } else {
      return await this.nfcCardRepository
        .query({
          filter: params.queryInput.filter,
          pageNumber: params.queryInput.pageNumber,
          pageSize: params.queryInput.pageSize,
          order: params.queryInput.order,
        })
        .execute();
    }
  }

  async getCardSchemeInfo(params: { cardPan: string }): Promise<{
    scheme: string;
    description: string;
    orgLogoUrl?: string;
    organizationName: string;
    issuerName: string;
  }> {
    const card = await this.nfcCardRepository.findOne({
      where: {
        pan: params.cardPan,
      },
    });

    if (!card) {
      throw new AppInputException('Invalid card pan');
    }

    if (!card.organizationId) {
      throw new AppInputException('Card not owned by any organization');
    }

    if (card.walletId || card.userId) {
      throw new AppInputException('Card already assigned to a customer');
    }

    const organization = await this.orgRepository.findByPk(card.organizationId);

    if (!organization) {
      throw new AppInputException('Invalid organization');
    }

    const appCardScheme = await this.appCardSchemeRepository.findOne({
      where: {
        scheme: card.scheme ?? '',
      },
    });

    if (!appCardScheme) {
      throw new AppInputException('Card scheme info not found');
    }

    return {
      scheme: card.scheme ?? '',
      description: appCardScheme.description,
      organizationName: organization.name,
      orgLogoUrl: organization.logoUrl,
      issuerName: card.issuer ?? '',
    };
  }

  async verifyCardCanBeCharged(cardPan: string): Promise<{charge: boolean; walletId: string; organizationId: string; userId: string}> {
    const [card] = await this.nfcCardRepository.sequelizeInstance.query(`SELECT * FROM nfc_cards WHERE pan = '${cardPan}' AND status = 'active' AND wallet_id IS NOT NULL AND user_id IS NOT NULL;`);
    const cardInfo: any = card[0];

    if (!cardInfo) {
      throw new AppInputException('Card not found or not active');
    }

    if (!cardInfo.organization_id) {
      throw new AppInputException('Card not owned by any organization');
    }

    return {
      charge: true,
      walletId: cardInfo.wallet_id,
      organizationId: cardInfo.organization_id,
      userId: cardInfo.user_id,
    };
  }
}
