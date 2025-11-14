import FormProgressModel from '../models/form-progress.model';
import { ModelRepository } from './repository';

export class FormProgressRepository extends ModelRepository<FormProgressModel> {
  constructor() {
    super(FormProgressModel.name, FormProgressModel.tableName);
    this.initFields(FormProgressModel);
  }
}
