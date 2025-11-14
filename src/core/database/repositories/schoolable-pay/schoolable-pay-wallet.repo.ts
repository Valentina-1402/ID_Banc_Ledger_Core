import { ModelRepository } from '../repository';
import SchoolablePayWalletModel from '../../models/schoolablepay-wallet.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayWalletJoinQueryBuilder } from '../joins/schoolablepay-wallet.build';

export class SchoolablePayWalletRepository extends ModelRepository<SchoolablePayWalletModel> {
  constructor() {
    super(SchoolablePayWalletModel.name, SchoolablePayWalletModel.tableName);
    this.initFields(SchoolablePayWalletModel);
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
  ): SchoolablePayWalletJoinQueryBuilder<SchoolablePayWalletModel> {
    const queryBuilder =
      new SchoolablePayWalletJoinQueryBuilder<SchoolablePayWalletModel>(
        SchoolablePayWalletModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
