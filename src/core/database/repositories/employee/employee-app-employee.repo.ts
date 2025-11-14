import { FilterQueryOrder } from 'src/core/types/types';
import EmployeeAppEmployeeModel from '../../models/employee-app-employee.model';
import { EmployeeJoinQueryBuilder } from '../joins/employee.builder';
import { ModelRepository } from '../repository';

export class EmployeeAppEmployeeRepository extends ModelRepository<EmployeeAppEmployeeModel> {
  constructor() {
    super(EmployeeAppEmployeeModel.name, EmployeeAppEmployeeModel.tableName);
    this.initFields(EmployeeAppEmployeeModel);
  }

  query(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): EmployeeJoinQueryBuilder<EmployeeAppEmployeeModel> {
    const queryBuilder = new EmployeeJoinQueryBuilder<EmployeeAppEmployeeModel>(
      EmployeeAppEmployeeModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
