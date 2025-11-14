import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import TransactionSessionModel from '../models/transaction-session.model';
import { TransactionSessionJoinQueryBuilder } from './joins/transaction-session.builder';

export class TransactionSessionRepository extends ModelRepository<TransactionSessionModel> {
  modelName = TransactionSessionModel.name;

  constructor() {
    super(
        TransactionSessionModel.name,
        TransactionSessionModel.tableName,
    );
    this.initFields(TransactionSessionModel);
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
  ): TransactionSessionJoinQueryBuilder<TransactionSessionModel> {
    const queryBuilder =
      new TransactionSessionJoinQueryBuilder<TransactionSessionModel>(
        TransactionSessionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
