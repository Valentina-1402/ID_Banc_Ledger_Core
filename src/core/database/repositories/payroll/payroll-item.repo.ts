import { ModelRepository } from '../repository';
import PayrollItemModel from '../../models/payroll-item.model';

export class PayrollItemRepository extends ModelRepository<PayrollItemModel> {
  constructor() {
    super(PayrollItemModel.name, PayrollItemModel.tableName);
    this.initFields(PayrollItemModel);
  }
}
