import { ModelRepository } from '../repository';
import LittleCardPaymentRequestsModel from '../../models/little-app-card-payments-requests.model';

export class LittleCardPaymentRequestsRepository extends ModelRepository<LittleCardPaymentRequestsModel> {
  constructor() {
    super(LittleCardPaymentRequestsModel.name, LittleCardPaymentRequestsModel.tableName);
    this.initFields(LittleCardPaymentRequestsModel);
  }
}
