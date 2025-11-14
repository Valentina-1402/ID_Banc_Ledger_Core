import { ModelRepository } from './repository';
import LedgerAccountModel from '../models/ledger-account.model';

export class LedgerAccountRepository extends ModelRepository<LedgerAccountModel> {
  constructor() {
    super(LedgerAccountModel.name, LedgerAccountModel.tableName);
    this.initFields(LedgerAccountModel);
  }
}
