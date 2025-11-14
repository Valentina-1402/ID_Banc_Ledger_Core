import InvoiceCommentsModel from '../../models/invoice-comments.model';
import { ModelRepository } from '../repository';

export class InvoiceCommentsRepository extends ModelRepository<InvoiceCommentsModel> {
  constructor() {
    super(InvoiceCommentsModel.name, InvoiceCommentsModel.tableName);
    this.initFields(InvoiceCommentsModel);
  }
}
