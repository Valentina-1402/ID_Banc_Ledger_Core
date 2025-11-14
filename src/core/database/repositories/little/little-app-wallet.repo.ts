import { ModelRepository } from '../repository';
import LittleAppWalletModel from '../../models/little-app-wallet.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { LittleAppWalletJoinQueryBuilder } from '../joins/little-app-wallet.builder';

export class LittleAppWalletRepository extends ModelRepository<LittleAppWalletModel> {
  constructor() {
    super(LittleAppWalletModel.name, LittleAppWalletModel.tableName);
    this.initFields(LittleAppWalletModel);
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
  ): LittleAppWalletJoinQueryBuilder<LittleAppWalletModel> {
    const queryBuilder =
      new LittleAppWalletJoinQueryBuilder<LittleAppWalletModel>(
        LittleAppWalletModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
