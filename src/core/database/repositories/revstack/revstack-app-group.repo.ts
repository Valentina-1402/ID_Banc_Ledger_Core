import { FilterQueryOrder } from 'src/core/types/types';
import RevstackAppGroupModel from '../../models/group.model';
import { RevstackGroupJoinQueryBuilder } from '../joins/revstack-group.builder';
import { ModelRepository } from '../repository';

export class RevstackAppGroupRepository extends ModelRepository<RevstackAppGroupModel> {
  constructor() {
    super(RevstackAppGroupModel.name, RevstackAppGroupModel.tableName);
    this.initFields(RevstackAppGroupModel);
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
  ): RevstackGroupJoinQueryBuilder<RevstackAppGroupModel> {
    const queryBuilder =
      new RevstackGroupJoinQueryBuilder<RevstackAppGroupModel>(
        RevstackAppGroupModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
