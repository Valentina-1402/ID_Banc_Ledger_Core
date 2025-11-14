import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayStaffModel from '../../models/schoolablepay-staffs.model';
import { SchoolablePayStaffJoinQueryBuilder } from '../joins/schoolable-pay-staff.builder';

export class SchoolablePayStaffRepository extends ModelRepository<SchoolablePayStaffModel> {
  constructor() {
    super(SchoolablePayStaffModel.name, SchoolablePayStaffModel.tableName);
    this.initFields(SchoolablePayStaffModel);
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
  ): SchoolablePayStaffJoinQueryBuilder<SchoolablePayStaffModel> {
    const queryBuilder =
      new SchoolablePayStaffJoinQueryBuilder<SchoolablePayStaffModel>(
        SchoolablePayStaffModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
