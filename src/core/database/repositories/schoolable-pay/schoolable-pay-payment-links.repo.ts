import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayPaymentLinksModel from '../../models/schoolablepay-payment-links.model';
import { SchoolablePayPaymentLinksJoinQueryBuilder } from '../joins/schoolable-pay-payment-links.builder';

export class SchoolablePayPaymentLinksRepository extends ModelRepository<SchoolablePayPaymentLinksModel> {
  constructor() {
    super(
      SchoolablePayPaymentLinksModel.name,
      SchoolablePayPaymentLinksModel.tableName,
    );
    this.initFields(SchoolablePayPaymentLinksModel);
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
  ): SchoolablePayPaymentLinksJoinQueryBuilder<SchoolablePayPaymentLinksModel> {
    const queryBuilder =
      new SchoolablePayPaymentLinksJoinQueryBuilder<SchoolablePayPaymentLinksModel>(
        SchoolablePayPaymentLinksModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
