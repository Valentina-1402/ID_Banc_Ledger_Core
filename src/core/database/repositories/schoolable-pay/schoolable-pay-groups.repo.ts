import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayGroupsModel from '../../models/schoolablepay-groups.model';
import { SchoolablePayGroupsJoinQueryBuilder } from '../joins/schoolable-pay-groups.builder';

export class SchoolablePayGroupsRepository extends ModelRepository<SchoolablePayGroupsModel> {
  constructor() {
    super(SchoolablePayGroupsModel.name, SchoolablePayGroupsModel.tableName);
    this.initFields(SchoolablePayGroupsModel);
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
  ): SchoolablePayGroupsJoinQueryBuilder<SchoolablePayGroupsModel> {
    const queryBuilder =
      new SchoolablePayGroupsJoinQueryBuilder<SchoolablePayGroupsModel>(
        SchoolablePayGroupsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
