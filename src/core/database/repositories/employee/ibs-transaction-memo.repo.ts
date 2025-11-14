import { FilterQueryOrder } from 'src/core/types/types';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';
import IbsTransactionCategoryModel from '../../models/ibs-transaction-category.model';
import IbsWalletTransactionMemoModel from '../../models/ibs-wallet-transaction-memo.model';

export class IbsWalletTransactionMemoRepository extends ModelRepository<IbsWalletTransactionMemoModel> {
  constructor() {
    super(IbsWalletTransactionMemoModel.name, IbsWalletTransactionMemoModel.tableName);
  }

  // query(
  //   input:
  //     | {
  //         order?: FilterQueryOrder;
  //         pageSize?: number;
  //         pageNumber?: number;
  //         filter?: Record<string, unknown>;
  //       }
  //     | undefined,
  // ): EmployersJoinQueryBuilder<EmployeeAppEmployerModel> {
  //   const queryBuilder =
  //     new EmployersJoinQueryBuilder<EmployeeAppEmployerModel>(
  //       EmployeeAppEmployerModel.tableName,
  //     );

  //   return queryBuilder.query(input);
  // }
}
