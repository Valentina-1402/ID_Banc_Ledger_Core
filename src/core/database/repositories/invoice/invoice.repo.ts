import { FilterQueryOrder } from 'src/core/types/types';
import InvoiceModel from '../../models/invoice.model';
import { InvoiceJoinQueryBuilder } from '../joins/invoice.builder';
import { ModelRepository } from '../repository';

export class InvoiceRepository extends ModelRepository<InvoiceModel> {
  constructor() {
    super(InvoiceModel.name, InvoiceModel.tableName);
    this.initFields(InvoiceModel);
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
  ): InvoiceJoinQueryBuilder<InvoiceModel> {
    const queryBuilder = new InvoiceJoinQueryBuilder<InvoiceModel>(
      InvoiceModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
