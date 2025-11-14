import { ModelRepository } from './repository';
import WalletKycModel from '../models/wallet-kyc.model';
import { WalletKycJoinQueryBuilder } from './joins/wallet-kyc.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class WalletKycRepository extends ModelRepository<WalletKycModel> {
  modelName = WalletKycModel.name;

  constructor() {
    super(WalletKycModel.name, WalletKycModel.tableName);
    this.initFields(WalletKycModel);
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
  ): WalletKycJoinQueryBuilder<WalletKycModel> {
    const queryBuilder = new WalletKycJoinQueryBuilder<WalletKycModel>(
      WalletKycModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
