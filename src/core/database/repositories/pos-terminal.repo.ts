import { ModelRepository } from './repository';
import PosTerminalModel from '../models/pos-terminal.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosTerminalJoinQueryBuilder } from './joins/pos-terminals.builder';

export class PosTerminalRepository extends ModelRepository<PosTerminalModel> {
  constructor() {
    super(PosTerminalModel.name, PosTerminalModel.tableName);
    this.initFields(PosTerminalModel);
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
  ): PosTerminalJoinQueryBuilder<PosTerminalModel> {
    const queryBuilder = new PosTerminalJoinQueryBuilder<PosTerminalModel>(
      PosTerminalModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
