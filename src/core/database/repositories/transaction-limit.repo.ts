import { FilterQueryOrder } from 'src/core/types/types';
import TransactionLimitModel from '../models/transaction-limit.model';
import { TransactionLimitJoinQueryBuilder } from './joins/transaction-limit.builder';
import { ModelRepository } from './repository';

export class TransactionLimitRepository extends ModelRepository<TransactionLimitModel> {
  constructor() {
    super(TransactionLimitModel.name, TransactionLimitModel.tableName);
    this.initFields(TransactionLimitModel);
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
  ): TransactionLimitJoinQueryBuilder<TransactionLimitModel> {
    const queryBuilder =
      new TransactionLimitJoinQueryBuilder<TransactionLimitModel>(
        TransactionLimitModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
