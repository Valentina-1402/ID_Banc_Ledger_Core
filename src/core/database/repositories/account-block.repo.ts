import { ModelRepository } from './repository';
import AccountBlockModel from '../models/account-block.model';

export class AccountBlockRepository extends ModelRepository<AccountBlockModel> {
  constructor() {
    super(AccountBlockModel.name, AccountBlockModel.tableName);
    this.initFields(AccountBlockModel);
  }
}
