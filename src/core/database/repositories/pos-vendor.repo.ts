import { ModelRepository } from './repository';
import PosVendorModel from '../models/pos-vendor.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { PosVendorJoinQueryBuilder } from './joins/pos-vendor.builder';
export class PosVendorRepository extends ModelRepository<PosVendorModel> {
  constructor() {
    super(PosVendorModel.name, PosVendorModel.tableName);
    this.initFields(PosVendorModel);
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
  ): PosVendorJoinQueryBuilder<PosVendorModel> {
    const queryBuilder = new PosVendorJoinQueryBuilder<PosVendorModel>(
      PosVendorModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
