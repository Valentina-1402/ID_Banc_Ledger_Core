import AppModel from '../models/app.model';
import { ModelRepository } from './repository';

export class AppRepository extends ModelRepository<AppModel> {
  constructor() {
    super(AppModel.name, AppModel.tableName);
    this.initFields(AppModel);
  }
}
