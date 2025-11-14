import { FilterQueryOrder } from 'src/core/types/types';
import RevstackCustomerModel from '../../../models/revstack-app-customer.model';
import { RevstackCustomerJoinQueryBuilder } from '../../joins/revstack-customer.builder';
import { ModelRepository } from '../../repository';

export class RevstackCustomerRepository extends ModelRepository<RevstackCustomerModel> {
  constructor() {
    super(RevstackCustomerModel.name, RevstackCustomerModel.tableName);
    this.initFields(RevstackCustomerModel);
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
  ): RevstackCustomerJoinQueryBuilder<RevstackCustomerModel> {
    const queryBuilder =
      new RevstackCustomerJoinQueryBuilder<RevstackCustomerModel>(
        RevstackCustomerModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
