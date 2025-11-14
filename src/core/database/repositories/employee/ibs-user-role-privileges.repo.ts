import { FilterQueryOrder } from 'src/core/types/types';
import IbsRolePrivilegeModel from '../../models/ibs-role-privileges.model';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';

export class IbsRolePrivilegeRepository extends ModelRepository<IbsRolePrivilegeModel> {
  constructor() {
    super(IbsRolePrivilegeModel.name, IbsRolePrivilegeModel.tableName);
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
