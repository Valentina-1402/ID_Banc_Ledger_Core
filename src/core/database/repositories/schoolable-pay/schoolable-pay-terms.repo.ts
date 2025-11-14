import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayTermModel from '../../models/schoolablepay-terms.model';
import { SchoolablePayTermJoinQueryBuilder } from '../joins/schoolable-pay-term.builder';

export class SchoolablePayTermRepository extends ModelRepository<SchoolablePayTermModel> {
  constructor() {
    super(SchoolablePayTermModel.name, SchoolablePayTermModel.tableName);
    this.initFields(SchoolablePayTermModel);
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
  ): SchoolablePayTermJoinQueryBuilder<SchoolablePayTermModel> {
    const queryBuilder =
      new SchoolablePayTermJoinQueryBuilder<SchoolablePayTermModel>(
        SchoolablePayTermModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
