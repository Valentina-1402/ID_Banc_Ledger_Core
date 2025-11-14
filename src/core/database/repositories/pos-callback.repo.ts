import { ModelRepository } from './repository';
import PosCallbackModel from '../models/pos-callback.model';

export class PosCallbackRepository extends ModelRepository<PosCallbackModel> {
  constructor() {
    super(PosCallbackModel.name, PosCallbackModel.tableName);
    this.initFields(PosCallbackModel);
  }
}
