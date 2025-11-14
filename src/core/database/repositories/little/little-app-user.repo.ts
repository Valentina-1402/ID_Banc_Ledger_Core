import { ModelRepository } from '../repository';
import LittleAppUserModel from '../../models/little-app-user.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { LittleAppUserJoinQueryBuilder } from '../joins/little-app-user.builder';

export class LittleAppUserRepository extends ModelRepository<LittleAppUserModel> {
  constructor() {
    super(LittleAppUserModel.name, LittleAppUserModel.tableName);
    this.initFields(LittleAppUserModel);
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
  ): LittleAppUserJoinQueryBuilder<LittleAppUserModel> {
    console.log(input);
    const queryBuilder = new LittleAppUserJoinQueryBuilder<LittleAppUserModel>(
      LittleAppUserModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
