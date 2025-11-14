import { ModelRepository } from './repository';
import PosSettlementGroupModel from '../models/pos-settlement-group.model';
import { PosSettlementGroupJoinQueryBuilder } from './joins/pos-settlement-group.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class PosSettlementGroupRepository extends ModelRepository<PosSettlementGroupModel> {
  constructor() {
    super(PosSettlementGroupModel.name, PosSettlementGroupModel.tableName);
    this.initFields(PosSettlementGroupModel);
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
  ): PosSettlementGroupJoinQueryBuilder<PosSettlementGroupModel> {
    const queryBuilder =
      new PosSettlementGroupJoinQueryBuilder<PosSettlementGroupModel>(
        PosSettlementGroupModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
