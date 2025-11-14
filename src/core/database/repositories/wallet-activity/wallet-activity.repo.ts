import WalletActivityModel from '../../models/wallet-activity.model';
import { ModelRepository } from '../repository';

export class WalletActivityRepository extends ModelRepository<WalletActivityModel> {
  constructor() {
    super(WalletActivityModel.name, WalletActivityModel.tableName);
    this.initFields(WalletActivityModel);
  }
}
