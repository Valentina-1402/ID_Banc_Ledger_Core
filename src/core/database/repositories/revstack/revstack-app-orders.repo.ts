import { FilterQueryOrder } from 'src/core/types/types';
import RevstackAppOrdersModel from '../../models/revstack-app-orders.model';
import { RevstackOrderJoinQueryBuilder } from '../joins/revstack-order.builder';
import { ModelRepository } from '../repository';

export default class RevstackAppOrdersRepository extends ModelRepository<RevstackAppOrdersModel> {
  constructor() {
    super(RevstackAppOrdersModel.name, RevstackAppOrdersModel.tableName);
    this.initFields(RevstackAppOrdersModel);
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
  ): RevstackOrderJoinQueryBuilder<RevstackAppOrdersModel> {
    const queryBuilder =
      new RevstackOrderJoinQueryBuilder<RevstackAppOrdersModel>(
        RevstackAppOrdersModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
