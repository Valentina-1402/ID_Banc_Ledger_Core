import ApiKeyModel from '../models/api-key.model';
import { ModelRepository } from './repository';

export class ApiKeyRepository extends ModelRepository<ApiKeyModel> {
  constructor() {
    super(ApiKeyModel.name, ApiKeyModel.tableName);
    this.initFields(ApiKeyModel);
  }
}
