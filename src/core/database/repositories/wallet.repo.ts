import { ModelRepository } from './repository';
import WalletModel from '../models/wallet.model';
import { WalletJoinQueryBuilder } from './joins/wallet.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class WalletRepository extends ModelRepository<WalletModel> {
  modelName = WalletModel.name;

  constructor() {
    super(WalletModel.name, WalletModel.tableName);
    this.initFields(WalletModel);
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
  ): WalletJoinQueryBuilder<WalletModel> {
    const queryBuilder = new WalletJoinQueryBuilder<WalletModel>(
      WalletModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
