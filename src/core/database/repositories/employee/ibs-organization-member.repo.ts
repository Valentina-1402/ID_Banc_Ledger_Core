import { FilterQueryOrder } from 'src/core/types/types';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';
import IbsOrganizationMemberModel from '../../models/ibs-organization-members';

export class IbsOrganizationMemberRepository extends ModelRepository<IbsOrganizationMemberModel> {
  constructor() {
    super(IbsOrganizationMemberModel.name, IbsOrganizationMemberModel.tableName);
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
