import { ModelRepository } from '../repository';
import SchoolablePayClassroomStudentsModel from '../../models/schoolablepay-classroom-students.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayClassroomStudentsJoinQueryBuilder } from '../joins/schoolable-pay-classroom-students.builder';

export class SchoolablePayClassroomStudentsRepository extends ModelRepository<SchoolablePayClassroomStudentsModel> {
  constructor() {
    super(
      SchoolablePayClassroomStudentsModel.name,
      SchoolablePayClassroomStudentsModel.tableName,
    );
    this.initFields(SchoolablePayClassroomStudentsModel);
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
  ): SchoolablePayClassroomStudentsJoinQueryBuilder<SchoolablePayClassroomStudentsModel> {
    const queryBuilder =
      new SchoolablePayClassroomStudentsJoinQueryBuilder<SchoolablePayClassroomStudentsModel>(
        SchoolablePayClassroomStudentsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
