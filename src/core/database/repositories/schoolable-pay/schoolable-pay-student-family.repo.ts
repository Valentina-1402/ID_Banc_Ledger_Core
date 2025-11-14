import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayStudentFamilyModel from '../../models/schoolablepay-student-family.model';
import { SchoolablePayStudentFamilyJoinQueryBuilder } from '../joins/schoolable-pay-student-family.builder';

export class SchoolablePayStudentFamilyRepository extends ModelRepository<SchoolablePayStudentFamilyModel> {
  constructor() {
    super(
      SchoolablePayStudentFamilyModel.name,
      SchoolablePayStudentFamilyModel.tableName,
    );
    this.initFields(SchoolablePayStudentFamilyModel);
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
  ): SchoolablePayStudentFamilyJoinQueryBuilder<SchoolablePayStudentFamilyModel> {
    const queryBuilder =
      new SchoolablePayStudentFamilyJoinQueryBuilder<SchoolablePayStudentFamilyModel>(
        SchoolablePayStudentFamilyModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
