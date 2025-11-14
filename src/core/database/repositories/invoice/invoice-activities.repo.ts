import InvoiceActivitiesModel from '../../models/invoice-activities.model';
import { ModelRepository } from '../repository';

export class InvoiceActivitiesRepository extends ModelRepository<InvoiceActivitiesModel> {
  constructor() {
    super(InvoiceActivitiesModel.name, InvoiceActivitiesModel.tableName);
    this.initFields(InvoiceActivitiesModel);
  }
}
