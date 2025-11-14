import { FilterQueryOrder } from 'src/core/types/types';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';
import IbsTransactionCategoryModel from '../../models/ibs-transaction-category.model';

export class IbsWalletTransactionCategoryRepository extends ModelRepository<IbsTransactionCategoryModel> {
  constructor() {
    super(IbsTransactionCategoryModel.name, IbsTransactionCategoryModel.tableName);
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
