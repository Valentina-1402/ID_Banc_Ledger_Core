import { ModelRepository } from '../repository';
import RevstackAppInvoiceTransactionsModel from '../../models/revstack-app-invoice-transactions.model';

export class RevstackAppInvoiceTransactionsRepository extends ModelRepository<RevstackAppInvoiceTransactionsModel> {
  constructor() {
    super(
      RevstackAppInvoiceTransactionsModel.name,
      RevstackAppInvoiceTransactionsModel.tableName,
    );
    this.initFields(RevstackAppInvoiceTransactionsModel);
  }
}
