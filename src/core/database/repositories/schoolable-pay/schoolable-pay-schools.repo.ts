import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePaySchoolModel from '../../models/schoolablepay-schools.model';
import { SchoolablePaySchoolJoinQueryBuilder } from '../joins/schoolable-pay-schools.builder';

export class SchoolablePaySchoolRepository extends ModelRepository<SchoolablePaySchoolModel> {
  constructor() {
    super(SchoolablePaySchoolModel.name, SchoolablePaySchoolModel.tableName);
    this.initFields(SchoolablePaySchoolModel);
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
  ): SchoolablePaySchoolJoinQueryBuilder<SchoolablePaySchoolModel> {
    const queryBuilder =
      new SchoolablePaySchoolJoinQueryBuilder<SchoolablePaySchoolModel>(
        SchoolablePaySchoolModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
