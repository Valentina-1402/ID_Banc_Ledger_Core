import { ModelRepository } from '../repository';
import PayrollModel from '../../models/payroll.model';
import { PayrollJoinQueryBuilder } from '../joins/payroll.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class PayrollRepository extends ModelRepository<PayrollModel> {
  constructor() {
    super(PayrollModel.name, PayrollModel.tableName);
    this.initFields(PayrollModel, ['snapshot']);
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
  ): PayrollJoinQueryBuilder<PayrollModel> {
    const queryBuilder = new PayrollJoinQueryBuilder<PayrollModel>(
      PayrollModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
