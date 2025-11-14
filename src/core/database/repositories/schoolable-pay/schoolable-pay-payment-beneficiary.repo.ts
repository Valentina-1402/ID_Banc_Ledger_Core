import { ModelRepository } from '../repository';
import SchoolablePayPaymentBeneficiaryModel from '../../models/schoolablepay-payment-beneficiary.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayPaymentBeneficiaryJoinQueryBuilder } from '../joins/schoolablepay-payment-beneficiary.model';

export class SchoolablePayPaymentBeneficiaryRepository extends ModelRepository<SchoolablePayPaymentBeneficiaryModel> {
  constructor() {
    super(
      SchoolablePayPaymentBeneficiaryModel.name,
      SchoolablePayPaymentBeneficiaryModel.tableName,
    );
    this.initFields(SchoolablePayPaymentBeneficiaryModel);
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
  ): SchoolablePayPaymentBeneficiaryJoinQueryBuilder<SchoolablePayPaymentBeneficiaryModel> {
    const queryBuilder =
      new SchoolablePayPaymentBeneficiaryJoinQueryBuilder<SchoolablePayPaymentBeneficiaryModel>(
        SchoolablePayPaymentBeneficiaryModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
