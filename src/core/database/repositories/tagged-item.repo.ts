import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import { TransactionSessionJoinQueryBuilder } from './joins/transaction-session.builder';
import TaggedItemModel from '../models/tagged-items.model';

export class TaggedItemRepository extends ModelRepository<TaggedItemModel> {
  modelName = TaggedItemModel.name;

  constructor() {
    super(
        TaggedItemModel.name,
        TaggedItemModel.tableName,
    );
    this.initFields(TaggedItemModel);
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
  ): TransactionSessionJoinQueryBuilder<TaggedItemModel> {
    const queryBuilder =
      new TransactionSessionJoinQueryBuilder<TaggedItemModel>(
        TaggedItemModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
