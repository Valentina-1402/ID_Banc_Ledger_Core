import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import LedgerLienModel from '../models/ledger-lien.model';
import { LedgerLienJoinQueryBuilder } from './joins/ledger-lien.builder';

export class LedgerLienRepository extends ModelRepository<LedgerLienModel> {
  constructor() {
    super(LedgerLienModel.name, LedgerLienModel.tableName);
    this.initFields(LedgerLienModel);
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
  ): LedgerLienJoinQueryBuilder<LedgerLienModel> {
    const queryBuilder =
      new LedgerLienJoinQueryBuilder<LedgerLienModel>(
        LedgerLienModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
