import { FilterQueryOrder } from 'src/core/types/types';
import IbsPendingTransactionModel from '../../models/ibs-pending-transaction.model';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';

export class IbsPendingTransactionRepository extends ModelRepository<IbsPendingTransactionModel> {
  constructor() {
    super(IbsPendingTransactionModel.name, IbsPendingTransactionModel.tableName);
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
