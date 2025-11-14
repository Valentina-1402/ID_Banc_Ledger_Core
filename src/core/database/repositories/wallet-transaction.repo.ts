import { ModelRepository } from './repository';
import WalletTransactionModel from '../models/wallet-transaction.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { WalletTransactionJoinQueryBuilder } from './joins/wallet-transactions.builder';

export class WalletTransactionRepository extends ModelRepository<WalletTransactionModel> {
  modelName = WalletTransactionModel.name;

  constructor() {
    super(WalletTransactionModel.name, WalletTransactionModel.tableName);
    this.initFields(WalletTransactionModel);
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
  ): WalletTransactionJoinQueryBuilder<WalletTransactionModel> {
    const queryBuilder =
      new WalletTransactionJoinQueryBuilder<WalletTransactionModel>(
        WalletTransactionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
