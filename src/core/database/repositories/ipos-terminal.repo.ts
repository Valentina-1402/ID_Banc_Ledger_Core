import { FilterQueryOrder } from 'src/core/types/types';
import { ModelRepository } from './repository';
import { NfcCardJoinQueryBuilder } from './joins/nfc-card.builder';
import IposTerminalModel from '../models/ipos-terminal.model';

export class IposTerminalRepository extends ModelRepository<IposTerminalModel> {
  constructor() {
    super(IposTerminalModel.name, IposTerminalModel.tableName);
    this.initFields(IposTerminalModel);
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
  ): NfcCardJoinQueryBuilder<IposTerminalModel> {
    const queryBuilder = new NfcCardJoinQueryBuilder<IposTerminalModel>(
      IposTerminalModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
