import { ModelRepository } from './repository';
import PosPaymentProcessorModel from '../models/pos-payment-processor.model';

export class PosPaymentProcessorRepository extends ModelRepository<PosPaymentProcessorModel> {
  constructor() {
    super(PosPaymentProcessorModel.name, PosPaymentProcessorModel.tableName);
    this.initFields(PosPaymentProcessorModel);
  }
}
