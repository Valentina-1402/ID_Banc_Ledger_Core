import { FilterQueryOrder } from 'src/core/types/types';
import EmployeeAppEmployerModel from '../../models/employee-app-employer.model';
import { EmployersJoinQueryBuilder } from '../joins/employers.builder';
import { ModelRepository } from '../repository';

export class EmployeeAppEmployerRepository extends ModelRepository<EmployeeAppEmployerModel> {
  constructor() {
    super(EmployeeAppEmployerModel.name, EmployeeAppEmployerModel.tableName);
    this.initFields(EmployeeAppEmployerModel);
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
  ): EmployersJoinQueryBuilder<EmployeeAppEmployerModel> {
    const queryBuilder =
      new EmployersJoinQueryBuilder<EmployeeAppEmployerModel>(
        EmployeeAppEmployerModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
