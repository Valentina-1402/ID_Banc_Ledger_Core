import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayFamiliesModel from '../../models/schoolablepay-families.model';
import { SchoolablePayFamiliesJoinQueryBuilder } from '../joins/schoolable-pay-families.builder';

export class SchoolablePayFamiliesRepository extends ModelRepository<SchoolablePayFamiliesModel> {
  constructor() {
    super(
      SchoolablePayFamiliesModel.name,
      SchoolablePayFamiliesModel.tableName,
    );
    this.initFields(SchoolablePayFamiliesModel);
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
  ): SchoolablePayFamiliesJoinQueryBuilder<SchoolablePayFamiliesModel> {
    const queryBuilder =
      new SchoolablePayFamiliesJoinQueryBuilder<SchoolablePayFamiliesModel>(
        SchoolablePayFamiliesModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
