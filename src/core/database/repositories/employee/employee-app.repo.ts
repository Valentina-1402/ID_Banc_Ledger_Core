import { ModelRepository } from '../repository';
import EmployeeAppModel from '../../models/employee-app.model';

export class EmployeeAppRepository extends ModelRepository<EmployeeAppModel> {
  constructor() {
    super(EmployeeAppModel.name, EmployeeAppModel.tableName);
    this.initFields(EmployeeAppModel);
  }
}
