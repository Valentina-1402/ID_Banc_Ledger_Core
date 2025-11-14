import { ModelRepository } from '../repository';
import PayrollSlipModel from '../../models/payroll-slip.model';

export class PayrollSlipRepository extends ModelRepository<PayrollSlipModel> {
  constructor() {
    super(PayrollSlipModel.name, PayrollSlipModel.tableName);
    this.initFields(PayrollSlipModel);
  }
}
