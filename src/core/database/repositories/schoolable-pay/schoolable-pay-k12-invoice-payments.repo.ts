import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayK12InvoicePaymentsModel from '../../models/schoolablepay-k12-invoice-payments.model';
import { SchoolablePayK12InvoicePaymentsJoinQueryBuilder } from '../joins/schoolable-pay-k12-invoice-payments.builder';

export class SchoolablePayK12InvoicePaymentsRepository extends ModelRepository<SchoolablePayK12InvoicePaymentsModel> {
  constructor() {
    super(
      SchoolablePayK12InvoicePaymentsModel.name,
      SchoolablePayK12InvoicePaymentsModel.tableName,
    );
    this.initFields(SchoolablePayK12InvoicePaymentsModel);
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
  ): SchoolablePayK12InvoicePaymentsJoinQueryBuilder<SchoolablePayK12InvoicePaymentsModel> {
    const queryBuilder =
      new SchoolablePayK12InvoicePaymentsJoinQueryBuilder<SchoolablePayK12InvoicePaymentsModel>(
        SchoolablePayK12InvoicePaymentsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
