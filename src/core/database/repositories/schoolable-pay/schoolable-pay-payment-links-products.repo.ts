import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayPaymentLinkProductsModel from '../../models/schoolablepay-payment-links-products.model';
import { SchoolablePayPaymentLinkProductsJoinQueryBuilder } from '../joins/schoolable-pay-payment-links-products.builder';

export class SchoolablePayPaymentLinkProductsRepository extends ModelRepository<SchoolablePayPaymentLinkProductsModel> {
  constructor() {
    super(
      SchoolablePayPaymentLinkProductsModel.name,
      SchoolablePayPaymentLinkProductsModel.tableName,
    );
    this.initFields(SchoolablePayPaymentLinkProductsModel);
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
  ): SchoolablePayPaymentLinkProductsJoinQueryBuilder<SchoolablePayPaymentLinkProductsModel> {
    const queryBuilder =
      new SchoolablePayPaymentLinkProductsJoinQueryBuilder<SchoolablePayPaymentLinkProductsModel>(
        SchoolablePayPaymentLinkProductsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
