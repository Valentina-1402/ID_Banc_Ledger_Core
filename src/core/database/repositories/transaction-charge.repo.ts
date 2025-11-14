import { ModelRepository } from './repository';
import TransactionChargeModel from '../models/transaction-charge.model';

export class TransactionChargeRepository extends ModelRepository<TransactionChargeModel> {
  constructor() {
    super(TransactionChargeModel.name, TransactionChargeModel.tableName);
    this.initFields(TransactionChargeModel);
  }
}
