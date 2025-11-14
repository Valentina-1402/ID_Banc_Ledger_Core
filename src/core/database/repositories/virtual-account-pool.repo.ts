import { ModelRepository } from './repository';
import VirtualAccountPoolModel from '../models/virtual-account-pool.model';

export class VirtualAccountPoolRepository extends ModelRepository<VirtualAccountPoolModel> {
  modelName = VirtualAccountPoolModel.name;

  constructor() {
    super(VirtualAccountPoolModel.name, VirtualAccountPoolModel.tableName);
    this.initFields(VirtualAccountPoolModel);
  }
}
