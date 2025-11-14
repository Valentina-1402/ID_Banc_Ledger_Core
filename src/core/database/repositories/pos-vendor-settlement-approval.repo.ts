import { ModelRepository } from './repository';
import PosVendorSettlementApprovalModel from '../models/pos-vendor-settlement-approval.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosVendorSettlementApprovalQueryBuilder } from './joins/pos-vendor-settlement-approval.builder';
export class PosVendorSettlementApprovalRepository extends ModelRepository<PosVendorSettlementApprovalModel> {
  constructor() {
    super(
      PosVendorSettlementApprovalModel.name,
      PosVendorSettlementApprovalModel.tableName,
    );
    this.initFields(PosVendorSettlementApprovalModel);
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
  ): PosVendorSettlementApprovalQueryBuilder<PosVendorSettlementApprovalModel> {
    const queryBuilder =
      new PosVendorSettlementApprovalQueryBuilder<PosVendorSettlementApprovalModel>(
        PosVendorSettlementApprovalModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
