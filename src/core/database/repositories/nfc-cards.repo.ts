import { FilterQueryOrder } from 'src/core/types/types';
import NfcCardsModel from '../models/nfc-cards.model';
import { ModelRepository } from './repository';
import { NfcCardJoinQueryBuilder } from './joins/nfc-card.builder';

export class NfcCardsRepository extends ModelRepository<NfcCardsModel> {
  constructor() {
    super(NfcCardsModel.name, NfcCardsModel.tableName);
    this.initFields(NfcCardsModel);
  }

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): NfcCardJoinQueryBuilder<NfcCardsModel> {
    const queryBuilder = new NfcCardJoinQueryBuilder<NfcCardsModel>(
      NfcCardsModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
