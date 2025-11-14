import { ModelRepository } from '../repository';
import LittleCardPaymentsModel from '../../models/little-app-card-payments.model';

export class LittleCardPaymentRepository extends ModelRepository<LittleCardPaymentsModel> {
  constructor() {
    super(LittleCardPaymentsModel.name, LittleCardPaymentsModel.tableName);
    this.initFields(LittleCardPaymentsModel);
  }
}
