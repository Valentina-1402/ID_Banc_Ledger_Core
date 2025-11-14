import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import { SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder } from '../joins/schoolable-pay-payment-links-order-transactions.builder';
import SchoolablePayPaymentLinkOrdersTransactionsModel from '../../models/schoolablepay-payment-links-order-transactions.model';

export class SchoolablePayPaymentLinkOrderTransactionsRepository extends ModelRepository<SchoolablePayPaymentLinkOrdersTransactionsModel> {
  constructor() {
    super(
      SchoolablePayPaymentLinkOrdersTransactionsModel.name,
      SchoolablePayPaymentLinkOrdersTransactionsModel.tableName,
    );
    this.initFields(SchoolablePayPaymentLinkOrdersTransactionsModel);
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
  ): SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<SchoolablePayPaymentLinkOrdersTransactionsModel> {
    const queryBuilder =
      new SchoolablePayPaymentLinkOrderTransactionsJoinQueryBuilder<SchoolablePayPaymentLinkOrdersTransactionsModel>(
        SchoolablePayPaymentLinkOrdersTransactionsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
