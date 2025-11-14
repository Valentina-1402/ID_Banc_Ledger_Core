import { FilterQueryOrder } from 'src/core/types/types';
import IbsAuditModel from '../../models/ibs-audit.model';
import { ModelRepository } from '../repository';
import { IbsAuditJoinQueryBuilder } from '../joins/ibs-audit.builder';

export class IbsAuditRepository extends ModelRepository<IbsAuditModel> {
  constructor() {
    super(IbsAuditModel.name, IbsAuditModel.tableName);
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
  ): IbsAuditJoinQueryBuilder<IbsAuditModel> {
    const queryBuilder =
      new IbsAuditJoinQueryBuilder<IbsAuditModel>(
        IbsAuditModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
