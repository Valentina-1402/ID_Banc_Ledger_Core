import { ModelRepository } from './repository';
import ChartOfAccountModel from '../models/chart-of-account.model';

export class ChartOfAccountRepository extends ModelRepository<ChartOfAccountModel> {
  constructor() {
    super(ChartOfAccountModel.name, ChartOfAccountModel.tableName);
    this.initFields(ChartOfAccountModel);
  }
}
