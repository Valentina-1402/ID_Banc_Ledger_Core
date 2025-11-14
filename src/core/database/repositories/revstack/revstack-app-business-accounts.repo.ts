import RevstackBusinessBankAccountModel from '../../models/revstack-app-business-account.model';
import { ModelRepository } from '../repository';

export default class RevstackAppBusinessBankAccountRepository extends ModelRepository<RevstackBusinessBankAccountModel> {
  constructor() {
    super(
      RevstackBusinessBankAccountModel.name,
      RevstackBusinessBankAccountModel.tableName,
    );
    this.initFields(RevstackBusinessBankAccountModel);
  }
}
