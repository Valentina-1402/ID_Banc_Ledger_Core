import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayInvoicesModel from '../../models/schoolablepay-invoices.model';
import { SchoolablePayInvoiceJoinQueryBuilder } from '../joins/schoolable-pay-invoice.builder';

export class SchoolablePayInvoiceRepository extends ModelRepository<SchoolablePayInvoicesModel> {
  constructor() {
    super(
      SchoolablePayInvoicesModel.name,
      SchoolablePayInvoicesModel.tableName,
    );
    this.initFields(SchoolablePayInvoicesModel);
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
  ): SchoolablePayInvoiceJoinQueryBuilder<SchoolablePayInvoicesModel> {
    const queryBuilder =
      new SchoolablePayInvoiceJoinQueryBuilder<SchoolablePayInvoicesModel>(
        SchoolablePayInvoicesModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
