import { FilterQueryOrder } from 'src/core/types/types';
import IbsUserPrivilegeModel from '../../models/ibs-user-privileges.model';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';

export class IbsUserPrivilegeRepository extends ModelRepository<IbsUserPrivilegeModel> {
  constructor() {
    super(IbsUserPrivilegeModel.name, IbsUserPrivilegeModel.tableName);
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
