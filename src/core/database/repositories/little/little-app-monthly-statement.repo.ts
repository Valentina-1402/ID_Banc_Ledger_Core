import { ModelRepository } from '../repository';
import LittleMonthlyStatementModel from '../../models/little-app-monthly-statement.model';

export class LittleMonthlyStatementRepository extends ModelRepository<LittleMonthlyStatementModel> {
  constructor() {
    super(
      LittleMonthlyStatementModel.name,
      LittleMonthlyStatementModel.tableName,
    );
    this.initFields(LittleMonthlyStatementModel);
  }
}
