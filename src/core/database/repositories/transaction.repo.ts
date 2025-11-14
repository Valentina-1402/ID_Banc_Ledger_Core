import { ModelRepository } from './repository';
import TransactionModel from '../models/transaction.model';

export class TransactionRepository extends ModelRepository<TransactionModel> {
  constructor() {
    super(TransactionModel.name, TransactionModel.tableName);
    this.initFields(TransactionModel);
  }
}
