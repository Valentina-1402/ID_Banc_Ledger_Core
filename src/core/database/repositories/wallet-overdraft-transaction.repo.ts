import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import WalletOverdraftTransactionModel from '../models/wallet-overdraft-transaction.model';
import { WalletOverdraftTransactionJoinQueryBuilder } from './joins/wallet-overdraft-transaction.builder';

export class WalletOverdraftTransactionRepository extends ModelRepository<WalletOverdraftTransactionModel> {
  modelName = WalletOverdraftTransactionModel.name;

  constructor() {
    super(
      WalletOverdraftTransactionModel.name,
      WalletOverdraftTransactionModel.tableName,
    );
    this.initFields(WalletOverdraftTransactionModel);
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
  ): WalletOverdraftTransactionJoinQueryBuilder<WalletOverdraftTransactionModel> {
    const queryBuilder =
      new WalletOverdraftTransactionJoinQueryBuilder<WalletOverdraftTransactionModel>(
        WalletOverdraftTransactionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
