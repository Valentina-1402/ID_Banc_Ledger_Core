import { ModelRepository } from './repository';
import VirtualWalletBalanceModel from '../models/virtual-wallet-balance.model';

export class VirtualWalletBalanceRepository extends ModelRepository<VirtualWalletBalanceModel> {
  modelName = VirtualWalletBalanceModel.name;

  constructor() {
    super(VirtualWalletBalanceModel.name, VirtualWalletBalanceModel.tableName);
    this.initFields(VirtualWalletBalanceModel);
  }
}
