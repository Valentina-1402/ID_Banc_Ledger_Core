import RevstackCustomerGroupModel from '../../../models/revstack-customer-group.model';
import { RevstackCustomerGroupJoinQueryBuilder } from '../../joins/revstack-customer-group.builder';
import { ModelRepository } from '../../repository';
import { FilterQueryOrder } from 'src/core/types/types';

export class RevstackCustomerGroupRepository extends ModelRepository<RevstackCustomerGroupModel> {
  constructor() {
    super(
      RevstackCustomerGroupModel.name,
      RevstackCustomerGroupModel.tableName,
    );
    this.initFields(RevstackCustomerGroupModel);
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
  ): RevstackCustomerGroupJoinQueryBuilder<RevstackCustomerGroupModel> {
    const queryBuilder =
      new RevstackCustomerGroupJoinQueryBuilder<RevstackCustomerGroupModel>(
        RevstackCustomerGroupModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
