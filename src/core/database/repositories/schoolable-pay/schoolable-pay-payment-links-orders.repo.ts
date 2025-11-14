import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayPaymentLinkOrdersModel from '../../models/schoolablepay-payment-links-orders.model';
import { SchoolablePayPaymentLinkOrdersJoinQueryBuilder } from '../joins/schoolable-pay-payment-links-orders.builder';

export class SchoolablePayPaymentLinkOrdersRepository extends ModelRepository<SchoolablePayPaymentLinkOrdersModel> {
  constructor() {
    super(
      SchoolablePayPaymentLinkOrdersModel.name,
      SchoolablePayPaymentLinkOrdersModel.tableName,
    );
    this.initFields(SchoolablePayPaymentLinkOrdersModel);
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
  ): SchoolablePayPaymentLinkOrdersJoinQueryBuilder<SchoolablePayPaymentLinkOrdersModel> {
    const queryBuilder =
      new SchoolablePayPaymentLinkOrdersJoinQueryBuilder<SchoolablePayPaymentLinkOrdersModel>(
        SchoolablePayPaymentLinkOrdersModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
