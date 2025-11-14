import { ModelRepository } from './repository';
import SchoolableWalletModel from '../models/schoolable-wallet.model';

export class SchoolableWalletRepository extends ModelRepository<SchoolableWalletModel> {
  constructor() {
    super(SchoolableWalletModel.name, SchoolableWalletModel.tableName);
    this.initFields(SchoolableWalletModel);
  }
}
