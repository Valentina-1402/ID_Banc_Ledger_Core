import { Inject } from '@nestjs/common';
import { APP_REPOSITORIES } from 'src/core/constants';
import NfcCardsModel from 'src/core/database/models/nfc-cards.model';
import { AppCardSchemeRepository } from 'src/core/database/repositories/app-card-scheme.repo';
import { CardRepository } from 'src/core/database/repositories/cards.repo';
import { NfcCardsRepository } from 'src/core/database/repositories/nfc-cards.repo';
// import { ICard } from 'src/core/types/enums/cards.enums';
import { PaginatedResponseWithJoins } from 'src/core/types/types';
import { HttpFullQuery } from 'src/core/utils/paginator/query-dto';
// import { CardsService } from 'src/domain/cards/cards.service';
import { NfcCardsService } from 'src/domain/cards/nfc.service';
// import {
//   PaginationQueryDTO,
//   PaginationQueryService,
// } from 'src/domain/kyc-service/common/pagination';

export class CardsAdminService {
  constructor(
    @Inject(APP_REPOSITORIES.CARD)
    private readonly cardRepository: CardRepository,
    @Inject(APP_REPOSITORIES.NFC_CARD)
    private readonly nfcCardRepository: NfcCardsRepository,
    // private readonly cardService: CardsService,
    private readonly nfcCardsService: NfcCardsService,
    @Inject(APP_REPOSITORIES.APP_CARD_SCHEME)
    private readonly cardSchemeRepository: AppCardSchemeRepository,
  ) {}

  // async getAllCards(paginationQueryDto: PaginationQueryDTO) {
  //   const paginationFilterDetail =
  //     PaginationQueryService.getPaginationFilterDetail(paginationQueryDto);

  //   const results = await this.cardRepository.findAll({
  //     ...paginationFilterDetail,
  //     order: [['createdAt', 'DESC']],
  //   });
  //   const { count } = await this.cardRepository.findAndCountAll();
  //   const meta = PaginationQueryService.getMeta({
  //     totalQueryCount: count,
  //     totalResultCount: results.length,
  //     currentPage: paginationQueryDto.pageNumber || 1,
  //     from: paginationFilterDetail.offset,
  //     itemsPerPage: paginationQueryDto.itemsPerPage || 20,
  //   });
  //   return { results, meta };
  // }

  // async getAllNfcCards(paginationQueryDto: PaginationQueryDTO) {
  //   const paginationFilterDetail =
  //     PaginationQueryService.getPaginationFilterDetail(paginationQueryDto);

  //   const results = await this.nfcCardRepository.findAll({
  //     ...paginationFilterDetail,
  //     order: [['createdAt', 'DESC']],
  //   });
  //   const { count } = await this.nfcCardRepository.findAndCountAll();
  //   const meta = PaginationQueryService.getMeta({
  //     totalQueryCount: count,
  //     totalResultCount: results.length,
  //     currentPage: paginationQueryDto.pageNumber || 1,
  //     from: paginationFilterDetail.offset,
  //     itemsPerPage: paginationQueryDto.itemsPerPage || 20,
  //   });
  //   return { results, meta };
  // }

  // async getCardById(id: string) {
  //   const card = await this.cardRepository.findByPk(id);
  //   return card;
  // }

  // async getNfcCardById(id: string) {
  //   const card = await this.nfcCardRepository.findByPk(id);
  //   return card;
  // }

  // async uploadCards(params: Omit<ICard, 'id' | 'createdAt' | 'updatedAt'>[]) {
  //   const cards = await this.cardService.createCards(params);
  //   return cards;
  // }

  // async uploadNfcCards(
  //   params: Omit<ICard, 'id' | 'createdAt' | 'updatedAt'>[],
  // ) {
  //   const cards = await this.nfcCardsService.createCards(params);
  //   return cards;
  // }

  async listAllNfcCards(params: {
    queryInput: HttpFullQuery;
  }): Promise<PaginatedResponseWithJoins<NfcCardsModel>> {
    return this.nfcCardsService.listAllNfcCards(params);
  }

  async listCardSchemes() {
    const schemes = await this.cardSchemeRepository.findAll();
    return schemes;
  }
}
