import { FilterQueryOrder } from 'src/core/types/types';
import IbsUserWalletPrivilegeModel from '../../models/ibs-user-wallet-privileges.model';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';

export class IbsUserWalletPrivilegeRepository extends ModelRepository<IbsUserWalletPrivilegeModel> {
  constructor() {
    super(IbsUserWalletPrivilegeModel.name, IbsUserWalletPrivilegeModel.tableName);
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
