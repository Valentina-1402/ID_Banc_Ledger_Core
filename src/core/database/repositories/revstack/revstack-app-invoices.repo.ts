import { FilterQueryOrder } from 'src/core/types/types';
import RevstackAppInvoiceModel from '../../models/revstack-app-invoices';
import { RevstackInvoiceJoinQueryBuilder } from '../joins/revstack-invoice-builder';
import { ModelRepository } from '../repository';

export class RevStackAppInvoicesRepository extends ModelRepository<RevstackAppInvoiceModel> {
  constructor() {
    super(
      RevstackAppInvoiceModel.name,
      RevstackAppInvoiceModel.tableName ?? 'revstack_invoice',
    );
    this.initFields(RevstackAppInvoiceModel);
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
  ): RevstackInvoiceJoinQueryBuilder<RevstackAppInvoiceModel> {
    const queryBuilder =
      new RevstackInvoiceJoinQueryBuilder<RevstackAppInvoiceModel>(
        RevstackAppInvoiceModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
