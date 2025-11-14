import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import WalletOverdraftProfileModel from '../models/wallet-overdraft-profile';
import { WalletOverdraftProfileJoinQueryBuilder } from './joins/wallet-overdraft-profile.builder';

export class WalletOverdraftProfileRepository extends ModelRepository<WalletOverdraftProfileModel> {
  modelName = WalletOverdraftProfileModel.name;

  constructor() {
    super(
      WalletOverdraftProfileModel.name,
      WalletOverdraftProfileModel.tableName,
    );
    this.initFields(WalletOverdraftProfileModel);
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
  ): WalletOverdraftProfileJoinQueryBuilder<WalletOverdraftProfileModel> {
    const queryBuilder =
      new WalletOverdraftProfileJoinQueryBuilder<WalletOverdraftProfileModel>(
        WalletOverdraftProfileModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
