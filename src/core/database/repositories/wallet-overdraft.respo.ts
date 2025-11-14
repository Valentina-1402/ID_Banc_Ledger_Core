import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import WalletOverdraftModel from '../models/wallet-overdraft.model';
import { WalletOverdraftJoinQueryBuilder } from './joins/wallet-overdraft.builder';

export class WalletOverdraftRepository extends ModelRepository<WalletOverdraftModel> {
  modelName = WalletOverdraftModel.name;

  constructor() {
    super(WalletOverdraftModel.name, WalletOverdraftModel.tableName);
    this.initFields(WalletOverdraftModel);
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
  ): WalletOverdraftJoinQueryBuilder<WalletOverdraftModel> {
    const queryBuilder =
      new WalletOverdraftJoinQueryBuilder<WalletOverdraftModel>(
        WalletOverdraftModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
