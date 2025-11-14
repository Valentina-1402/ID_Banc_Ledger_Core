import { ModelRepository } from './repository';
import JournalModel from '../models/journal.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { JournalEntryJoinQueryBuilder } from './joins/journal-entry.builder';

export class JournalRepository extends ModelRepository<JournalModel> {
  constructor() {
    super(JournalModel.name, JournalModel.tableName);
    this.initFields(JournalModel);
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
  ): JournalEntryJoinQueryBuilder<JournalModel> {
    const queryBuilder = new JournalEntryJoinQueryBuilder<JournalModel>(
      JournalModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
