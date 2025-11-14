import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import VirtualAccountSessionModel from '../models/virtual-account-session.model';
import { VirtualAccountSessionJoinQueryBuilder } from './joins/virtual-account-session.builder';

export class VirtualAccountSessionRepository extends ModelRepository<VirtualAccountSessionModel> {
  modelName = VirtualAccountSessionModel.name;

  constructor() {
    super(
      VirtualAccountSessionModel.name,
      VirtualAccountSessionModel.tableName,
    );
    this.initFields(VirtualAccountSessionModel);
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
  ): VirtualAccountSessionJoinQueryBuilder<VirtualAccountSessionModel> {
    const queryBuilder =
      new VirtualAccountSessionJoinQueryBuilder<VirtualAccountSessionModel>(
        VirtualAccountSessionModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
