import { ModelRepository } from '../repository';
import SchoolablePayWithdrawalModel from '../../models/schoolablepay-withdrawal.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayWithdrawalJoinQueryBuilder } from '../joins/schoolablepay-withdrawal.builder';

export class SchoolablePayWithdrawalRepository extends ModelRepository<SchoolablePayWithdrawalModel> {
  constructor() {
    super(
      SchoolablePayWithdrawalModel.name,
      SchoolablePayWithdrawalModel.tableName,
    );
    this.initFields(SchoolablePayWithdrawalModel);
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
  ): SchoolablePayWithdrawalJoinQueryBuilder<SchoolablePayWithdrawalModel> {
    const queryBuilder =
      new SchoolablePayWithdrawalJoinQueryBuilder<SchoolablePayWithdrawalModel>(
        SchoolablePayWithdrawalModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
