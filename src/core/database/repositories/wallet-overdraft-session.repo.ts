import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import WalletOverdraftSessionModel from '../models/wallet-overdraft-session.model';
import { WalletOverdraftSessionJoinQueryBuilder } from './joins/wallet-overdraft-session.builder';

export class WalletOverdraftSessionRepository extends ModelRepository<WalletOverdraftSessionModel> {
  modelName = WalletOverdraftSessionModel.name;

  constructor() {
    super(
      WalletOverdraftSessionModel.name,
      WalletOverdraftSessionModel.tableName,
    );
    this.initFields(WalletOverdraftSessionModel);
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
  ): WalletOverdraftSessionJoinQueryBuilder<WalletOverdraftSessionModel> {
    const queryBuilder =
      new WalletOverdraftSessionJoinQueryBuilder<WalletOverdraftSessionModel>(
        WalletOverdraftSessionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
