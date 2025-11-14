import { ModelRepository } from '../repository';
import PayrollAddonModel from '../../models/payroll-addon.model';

export class PayrollAddonRepository extends ModelRepository<PayrollAddonModel> {
  constructor() {
    super(PayrollAddonModel.name, PayrollAddonModel.tableName);
    this.initFields(PayrollAddonModel);
  }
}
