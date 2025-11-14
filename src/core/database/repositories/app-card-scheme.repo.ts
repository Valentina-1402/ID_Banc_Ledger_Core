import AppCardSchemeModel from '../models/app-card-scheme.model';
import { ModelRepository } from './repository';

export class AppCardSchemeRepository extends ModelRepository<AppCardSchemeModel> {
  constructor() {
    super(AppCardSchemeModel.name, AppCardSchemeModel.tableName);
    this.initFields(AppCardSchemeModel);
  }
}
