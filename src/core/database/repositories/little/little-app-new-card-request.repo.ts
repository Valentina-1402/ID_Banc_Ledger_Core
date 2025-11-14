import { ModelRepository } from '../repository';
import LittleNewCardRequestsModel from '../../models/little-app-new-card.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { LittleAppNewCardRequestsJoinQueryBuilder } from '../joins/little-app-new-card-requests.builder';

export class LittleNewCardRequestsRepository extends ModelRepository<LittleNewCardRequestsModel> {
  constructor() {
    super(LittleNewCardRequestsModel.name, LittleNewCardRequestsModel.tableName);
    this.initFields(LittleNewCardRequestsModel);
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
  ): LittleAppNewCardRequestsJoinQueryBuilder<LittleNewCardRequestsModel> {
    const queryBuilder = new LittleAppNewCardRequestsJoinQueryBuilder<LittleNewCardRequestsModel>(
      LittleNewCardRequestsModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
