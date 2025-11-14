import CheckInCheckOutModel from '../models/checkin-checkout.model';
import { ModelRepository } from './repository';

export class CheckInCheckoutRepository extends ModelRepository<CheckInCheckOutModel> {
  constructor() {
    super(CheckInCheckOutModel.name, CheckInCheckOutModel.tableName);
    this.initFields(CheckInCheckOutModel);
  }
}
