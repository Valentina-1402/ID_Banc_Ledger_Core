import { ModelRepository } from '../repository';
import LittleCardReplacementRequestsModel from '../../models/little-app-card-replacement.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { LittleAppCardReplacementRequestsJoinQueryBuilder } from '../joins/little-app-card-replacement-requests.builder';

export class LittleCardReplacementRequestsRepository extends ModelRepository<LittleCardReplacementRequestsModel> {
  constructor() {
    super(LittleCardReplacementRequestsModel.name, LittleCardReplacementRequestsModel.tableName);
    this.initFields(LittleCardReplacementRequestsModel);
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
  ): LittleAppCardReplacementRequestsJoinQueryBuilder<LittleCardReplacementRequestsModel> {
    const queryBuilder = new LittleAppCardReplacementRequestsJoinQueryBuilder<LittleCardReplacementRequestsModel>(
      LittleCardReplacementRequestsModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
