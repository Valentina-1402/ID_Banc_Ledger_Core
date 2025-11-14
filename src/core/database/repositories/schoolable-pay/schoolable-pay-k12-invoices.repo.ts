import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayK12InvoicesModel from '../../models/schoolablepay-k12-invoices.model';
import { SchoolablePayK12InvoiceJoinQueryBuilder } from '../joins/schoolable-pay-k12-invoice.builder';

export class SchoolablePayK12InvoiceRepository extends ModelRepository<SchoolablePayK12InvoicesModel> {
  constructor() {
    super(
      SchoolablePayK12InvoicesModel.name,
      SchoolablePayK12InvoicesModel.tableName,
    );
    this.initFields(SchoolablePayK12InvoicesModel);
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
  ): SchoolablePayK12InvoiceJoinQueryBuilder<SchoolablePayK12InvoicesModel> {
    const queryBuilder =
      new SchoolablePayK12InvoiceJoinQueryBuilder<SchoolablePayK12InvoicesModel>(
        SchoolablePayK12InvoicesModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
