import RevstackAppWalletModel from '../../models/revstack-app-wallet.model';
import { ModelRepository } from '../repository';

export class RevstackAppWalletRepository extends ModelRepository<RevstackAppWalletModel> {
  constructor() {
    super(RevstackAppWalletModel.name, RevstackAppWalletModel.tableName);
    this.initFields(RevstackAppWalletModel);
  }
}
