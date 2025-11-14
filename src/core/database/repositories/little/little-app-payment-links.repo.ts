import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import LittleAppPaymentLinksModel from '../../models/little-app-payment-links.model';
import { LittleAppPaymentLinksJoinQueryBuilder } from '../joins/little-app-payment-links.builder';

export class LittleAppPaymentLinksRepository extends ModelRepository<LittleAppPaymentLinksModel> {
  constructor() {
    super(LittleAppPaymentLinksModel.name, LittleAppPaymentLinksModel.tableName);
    this.initFields(LittleAppPaymentLinksModel);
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
  ): LittleAppPaymentLinksJoinQueryBuilder<LittleAppPaymentLinksModel> {
    const queryBuilder =
      new LittleAppPaymentLinksJoinQueryBuilder<LittleAppPaymentLinksModel>(
        LittleAppPaymentLinksModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
