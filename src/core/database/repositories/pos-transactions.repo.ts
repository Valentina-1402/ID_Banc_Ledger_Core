import { ModelRepository } from './repository';
import PosTransactionModel from '../models/pos-transactions.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosTransactionJoinQueryBuilder } from './joins/pos-transaction.builder';
export class PosTransactionRepository extends ModelRepository<PosTransactionModel> {
  constructor() {
    super(PosTransactionModel.name, PosTransactionModel.tableName);
    this.initFields(PosTransactionModel);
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
  ): PosTransactionJoinQueryBuilder<PosTransactionModel> {
    const queryBuilder =
      new PosTransactionJoinQueryBuilder<PosTransactionModel>(
        PosTransactionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
