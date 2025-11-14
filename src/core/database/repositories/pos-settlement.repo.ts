import { ModelRepository } from './repository';
import PosSettlementModel from '../models/pos-settlement.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosSettlementJoinQueryBuilder } from './joins/pos-settlement.builder';

export class PosSettlementRepository extends ModelRepository<PosSettlementModel> {
  constructor() {
    super(PosSettlementModel.name, PosSettlementModel.tableName);
    this.initFields(PosSettlementModel);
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
  ): PosSettlementJoinQueryBuilder<PosSettlementModel> {
    const queryBuilder = new PosSettlementJoinQueryBuilder<PosSettlementModel>(
      PosSettlementModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
