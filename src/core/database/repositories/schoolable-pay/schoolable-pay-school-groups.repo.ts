import { ModelRepository } from '../repository';
import SchoolablePaySchoolGroupsModel from '../../models/schoolablepay-school-groups.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePaySchoolGroupsJoinQueryBuilder } from '../joins/schoolable-pay-school-groups.builder';

export class SchoolablePaySchoolGroupsRepository extends ModelRepository<SchoolablePaySchoolGroupsModel> {
  constructor() {
    super(
      SchoolablePaySchoolGroupsModel.name,
      SchoolablePaySchoolGroupsModel.tableName,
    );
    this.initFields(SchoolablePaySchoolGroupsModel);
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
  ): SchoolablePaySchoolGroupsJoinQueryBuilder<SchoolablePaySchoolGroupsModel> {
    const queryBuilder =
      new SchoolablePaySchoolGroupsJoinQueryBuilder<SchoolablePaySchoolGroupsModel>(
        SchoolablePaySchoolGroupsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
