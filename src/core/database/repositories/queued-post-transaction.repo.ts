import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import QueuedPosTransactionModel from '../models/queued-pos-transaction.model';
import { QueuedPosTransactionJoinQueryBuilder } from './joins/queued-pos-transaction.builder';

export class QueuedPosTransactionRepository extends ModelRepository<QueuedPosTransactionModel> {
  constructor() {
    super(QueuedPosTransactionModel.name, QueuedPosTransactionModel.tableName);
    this.initFields(QueuedPosTransactionModel);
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
  ): QueuedPosTransactionJoinQueryBuilder<QueuedPosTransactionModel> {
    const queryBuilder =
      new QueuedPosTransactionJoinQueryBuilder<QueuedPosTransactionModel>(
        QueuedPosTransactionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
