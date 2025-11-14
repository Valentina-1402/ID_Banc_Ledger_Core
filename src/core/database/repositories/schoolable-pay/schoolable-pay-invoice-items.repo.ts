import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayInvoiceItemsModel from '../../models/schoolablepay-invoice-items.model';
import { SchoolablePayInvoiceItemsJoinQueryBuilder } from '../joins/schoolable-pay-invoice-items.builder';

export class SchoolablePayInvoiceItemsRepository extends ModelRepository<SchoolablePayInvoiceItemsModel> {
  constructor() {
    super(
      SchoolablePayInvoiceItemsModel.name,
      SchoolablePayInvoiceItemsModel.tableName,
    );
    this.initFields(SchoolablePayInvoiceItemsModel);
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
  ): SchoolablePayInvoiceItemsJoinQueryBuilder<SchoolablePayInvoiceItemsModel> {
    const queryBuilder =
      new SchoolablePayInvoiceItemsJoinQueryBuilder<SchoolablePayInvoiceItemsModel>(
        SchoolablePayInvoiceItemsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
