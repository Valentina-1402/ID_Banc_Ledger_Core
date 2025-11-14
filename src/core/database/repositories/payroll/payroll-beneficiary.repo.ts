import { ModelRepository } from '../repository';
import PayrollBeneficiaryModel from '../../models/payroll-beneficiary.model';
import { PayrollBeneficiaryJoinQueryBuilder } from '../joins/payroll-beneficiary.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class PayrollBeneficiaryRepository extends ModelRepository<PayrollBeneficiaryModel> {
  constructor() {
    super(PayrollBeneficiaryModel.name, PayrollBeneficiaryModel.tableName);
    this.initFields(PayrollBeneficiaryModel);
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
  ): PayrollBeneficiaryJoinQueryBuilder<PayrollBeneficiaryModel> {
    const queryBuilder =
      new PayrollBeneficiaryJoinQueryBuilder<PayrollBeneficiaryModel>(
        PayrollBeneficiaryModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
