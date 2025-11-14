import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePaySessionModel from '../../models/schoolablepay-sessions.model';
import { SchoolablePaySessionJoinQueryBuilder } from '../joins/schoolable-pay-session.builder';

export class SchoolablePaySessionRepository extends ModelRepository<SchoolablePaySessionModel> {
  constructor() {
    super(SchoolablePaySessionModel.name, SchoolablePaySessionModel.tableName);
    this.initFields(SchoolablePaySessionModel);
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
  ): SchoolablePaySessionJoinQueryBuilder<SchoolablePaySessionModel> {
    const queryBuilder =
      new SchoolablePaySessionJoinQueryBuilder<SchoolablePaySessionModel>(
        SchoolablePaySessionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
