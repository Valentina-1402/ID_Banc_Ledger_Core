import { ModelRepository } from './repository';
import TagModel from '../models/tags.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { TagJoinQueryBuilder } from './joins/tag.builder';

export class TagRepository extends ModelRepository<TagModel> {
  constructor() {
    super(TagModel.name, TagModel.tableName);
    this.initFields(TagModel);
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
  ): TagJoinQueryBuilder<TagModel> {
    const queryBuilder =
      new TagJoinQueryBuilder<TagModel>(
        TagModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
