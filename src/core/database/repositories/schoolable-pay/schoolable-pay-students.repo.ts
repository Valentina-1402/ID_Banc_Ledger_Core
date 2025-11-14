import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayStudentModel from '../../models/schoolablepay-students.model';
import { SchoolablePayStudentJoinQueryBuilder } from '../joins/schoolable-pay-students.builder';

export class SchoolablePayStudentRepository extends ModelRepository<SchoolablePayStudentModel> {
  constructor() {
    super(SchoolablePayStudentModel.name, SchoolablePayStudentModel.tableName);
    this.initFields(SchoolablePayStudentModel);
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
  ): SchoolablePayStudentJoinQueryBuilder<SchoolablePayStudentModel> {
    const queryBuilder =
      new SchoolablePayStudentJoinQueryBuilder<SchoolablePayStudentModel>(
        SchoolablePayStudentModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
