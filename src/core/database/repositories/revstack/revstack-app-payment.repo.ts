import { FilterQueryOrder } from 'src/core/types/types';
import RevstackAppPaymentModel from '../../models/revstack-app-payment';
import { RevstackPaymentBuilder } from '../joins/revstack-payment.builder';
import { ModelRepository } from '../repository';

export class RevstackAppPaymentRepository extends ModelRepository<RevstackAppPaymentModel> {
  constructor() {
    super(RevstackAppPaymentModel.name, RevstackAppPaymentModel.tableName);
    this.initFields(RevstackAppPaymentModel);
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
  ): RevstackPaymentBuilder<RevstackAppPaymentModel> {
    const queryBuilder = new RevstackPaymentBuilder<RevstackAppPaymentModel>(
      RevstackAppPaymentModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
