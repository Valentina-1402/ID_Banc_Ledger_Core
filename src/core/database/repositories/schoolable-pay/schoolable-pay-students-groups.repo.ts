import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayStudentGroupsModel from '../../models/schoolablepay-student-groups.model';
import { SchoolablePayStudentsGroupsJoinQueryBuilder } from '../joins/schoolable-pay-students-groups.builder';

export class SchoolablePayStudentsGroupsRepository extends ModelRepository<SchoolablePayStudentGroupsModel> {
  constructor() {
    super(
      SchoolablePayStudentGroupsModel.name,
      SchoolablePayStudentGroupsModel.tableName,
    );
    this.initFields(SchoolablePayStudentGroupsModel);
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
  ): SchoolablePayStudentsGroupsJoinQueryBuilder<SchoolablePayStudentGroupsModel> {
    const queryBuilder =
      new SchoolablePayStudentsGroupsJoinQueryBuilder<SchoolablePayStudentGroupsModel>(
        SchoolablePayStudentGroupsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
