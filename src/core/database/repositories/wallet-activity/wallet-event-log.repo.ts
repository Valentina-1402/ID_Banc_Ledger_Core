import WalletEventLogModel from '../../models/wallet-event-log.model';
import { ModelRepository } from '../repository';

export class WalletEventLogRepository extends ModelRepository<WalletEventLogModel> {
  constructor() {
    super(WalletEventLogModel.name, WalletEventLogModel.tableName);
    this.initFields(WalletEventLogModel);
  }
}
