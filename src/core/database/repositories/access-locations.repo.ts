import { ModelRepository } from './repository';
import AccessLocationModel from '../models/access-location.model';

export class AccessLocationRepository extends ModelRepository<AccessLocationModel> {
  constructor() {
    super(AccessLocationModel.name, AccessLocationModel.tableName);
    this.initFields(AccessLocationModel);
  }
}
