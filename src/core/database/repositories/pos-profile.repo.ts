import { ModelRepository } from './repository';
import PosTerminalProfileModel from '../models/pos-profile.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosProfileJoinQueryBuilder } from './joins/pos-profile.builder';

export class PosTerminalProfileRepository extends ModelRepository<PosTerminalProfileModel> {
  constructor() {
    super(PosTerminalProfileModel.name, PosTerminalProfileModel.tableName);
    this.initFields(PosTerminalProfileModel);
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
  ): PosProfileJoinQueryBuilder<PosTerminalProfileModel> {
    const queryBuilder =
      new PosProfileJoinQueryBuilder<PosTerminalProfileModel>(
        PosTerminalProfileModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
