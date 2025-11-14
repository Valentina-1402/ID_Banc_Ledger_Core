import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import SchoolablePayPaymentLinkGroupsModel from '../../models/schoolablepay-payment-links-groups.model';
import { SchoolablePayPaymentLinkGroupsJoinQueryBuilder } from '../joins/schoolable-pay-payment-links-groups.builder';

export class SchoolablePayPaymentLinkGroupsRepository extends ModelRepository<SchoolablePayPaymentLinkGroupsModel> {
  constructor() {
    super(
      SchoolablePayPaymentLinkGroupsModel.name,
      SchoolablePayPaymentLinkGroupsModel.tableName,
    );
    this.initFields(SchoolablePayPaymentLinkGroupsModel);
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
  ): SchoolablePayPaymentLinkGroupsJoinQueryBuilder<SchoolablePayPaymentLinkGroupsModel> {
    const queryBuilder =
      new SchoolablePayPaymentLinkGroupsJoinQueryBuilder<SchoolablePayPaymentLinkGroupsModel>(
        SchoolablePayPaymentLinkGroupsModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
