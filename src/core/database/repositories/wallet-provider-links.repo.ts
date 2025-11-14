import { ModelRepository } from './repository';
import WalletProviderLinksModel from '../models/wallet-provider-links.model';

export class WalletProviderLinksRepository extends ModelRepository<WalletProviderLinksModel> {
  constructor() {
    super(WalletProviderLinksModel.name, WalletProviderLinksModel.tableName);
    this.initFields(WalletProviderLinksModel);
  }
}
