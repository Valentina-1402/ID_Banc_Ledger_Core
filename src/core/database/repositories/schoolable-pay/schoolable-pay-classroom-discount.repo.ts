import { ModelRepository } from '../repository';
import SchoolablePayClassroomDiscountModel from '../../models/schoolablepay-classroom-discount.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayClassroomDiscountsJoinQueryBuilder } from '../joins/schoolable-pay-classroom-discounts.builder';

export class SchoolablePayClassroomDiscountRepository extends ModelRepository<SchoolablePayClassroomDiscountModel> {
  constructor() {
    super(
      SchoolablePayClassroomDiscountModel.name,
      SchoolablePayClassroomDiscountModel.tableName,
    );
    this.initFields(SchoolablePayClassroomDiscountModel);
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
  ): SchoolablePayClassroomDiscountsJoinQueryBuilder<SchoolablePayClassroomDiscountModel> {
    const queryBuilder =
      new SchoolablePayClassroomDiscountsJoinQueryBuilder<SchoolablePayClassroomDiscountModel>(
        SchoolablePayClassroomDiscountModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
