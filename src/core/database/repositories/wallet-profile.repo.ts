import { ModelRepository } from './repository';
import WalletProfileModel from '../models/wallet-profile.model';
import { WalletKycJoinQueryBuilder } from './joins/wallet-kyc.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class WalletProfileRepository extends ModelRepository<WalletProfileModel> {
  modelName = WalletProfileModel.name;

  constructor() {
    super(WalletProfileModel.name, WalletProfileModel.tableName);
    this.initFields(WalletProfileModel);
  }

  findByTagName(profileTagName: string) {
    return this.findOne({
      where: {
        tag: profileTagName,
      },
    });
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
  ): WalletKycJoinQueryBuilder<WalletProfileModel> {
    const queryBuilder = new WalletKycJoinQueryBuilder<WalletProfileModel>(
        WalletProfileModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
