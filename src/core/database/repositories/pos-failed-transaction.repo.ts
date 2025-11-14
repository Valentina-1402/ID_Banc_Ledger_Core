import { ModelRepository } from './repository';
import PosFailedTransactionModel from '../models/pos-failed-transaction.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosFailedTransactionJoinQueryBuilder } from './joins/pos-failed-tranaction.builder';

export class PosFailedTransactionRepository extends ModelRepository<PosFailedTransactionModel> {
  constructor() {
    super(PosFailedTransactionModel.name, PosFailedTransactionModel.tableName);
    this.initFields(PosFailedTransactionModel);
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
  ): PosFailedTransactionJoinQueryBuilder<PosFailedTransactionModel> {
    const queryBuilder =
      new PosFailedTransactionJoinQueryBuilder<PosFailedTransactionModel>(
        PosFailedTransactionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
