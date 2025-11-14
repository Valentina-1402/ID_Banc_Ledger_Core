import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { APP_REPOSITORIES } from 'src/core/constants';
import { CardRepository } from 'src/core/database/repositories/cards.repo';
import { sequelizeFactory } from 'src/core/database/util';
import { CardStatus, ICard } from 'src/core/types/enums/cards.enums';
import { v1 as uuidV1 } from 'uuid';

@Injectable()
export class CardsService {
  constructor(
    @Inject(APP_REPOSITORIES.CARD)
    private readonly cardRepository: CardRepository,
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
    const card = await this.cardRepository.findOne({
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

  async createCard(params: Omit<ICard, 'id' | 'createdAt' | 'updatedAt'>) {
    await this.checkExistingCard({
      pan: params.pan,
      serialNumber: params.serialNumber,
      expiryMonth: params.expiryMonth,
      expiryYear: params.expiryYear,
    });
    const card = await this.cardRepository.create(params);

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
    const cards = await this.cardRepository.bulkCreate(processedData, {
      transaction,
    });
    return cards;
  }

  async getCardById(id: string, userId: string) {
    const card = await this.cardRepository.findOne({ where: { id, userId } });

    return card;
  }

  async getCardByPan(pan: string) {
    const card = await this.cardRepository.findOne({ where: { pan } });

    return card;
  }

  async getCardBySerialNumber(serialNumber: string) {
    const card = await this.cardRepository.findOne({
      where: { serialNumber },
    });

    return card;
  }

  async getUserCards(userId: string) {
    const cards = await this.cardRepository.findAll({ where: { userId } });

    return cards;
  }

  async blockCard(id: string, userId: string) {
    const card = await this.cardRepository.findOne({ where: { id, userId } });

    if (!card) {
      throw new Error('Card not found');
    }

    const blockedCard = await card.update({ status: CardStatus.BLOCKED });

    return blockedCard;
  }

  async unblockCard(id: string, userId: string) {
    const card = await this.cardRepository.findOne({ where: { id, userId } });

    if (!card) {
      throw new Error('Card not found');
    }

    const unblockedCard = await card.update({ status: CardStatus.ACTIVE });

    return unblockedCard;
  }
}
