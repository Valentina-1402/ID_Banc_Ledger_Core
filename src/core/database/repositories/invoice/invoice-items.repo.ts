import InvoiceItemsModel from '../../models/invoice-items.model';
import { ModelRepository } from '../repository';

export class InvoiceItemsRepository extends ModelRepository<InvoiceItemsModel> {
  constructor() {
    super(InvoiceItemsModel.name, InvoiceItemsModel.tableName);
    this.initFields(InvoiceItemsModel);
  }
}
