import { FilterQueryOrder } from 'src/core/types/types';
import RevstackVendorModel from '../../models/vendor.model';
import { RevstackVendorJoinQueryBuilder } from '../joins/revstack-vendors.builder';
import { ModelRepository } from '../repository';

export class RevstackVendorRepository extends ModelRepository<RevstackVendorModel> {
  constructor() {
    super(RevstackVendorModel.name, RevstackVendorModel.tableName);
    this.initFields(RevstackVendorModel);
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
  ): RevstackVendorJoinQueryBuilder<RevstackVendorModel> {
    const queryBuilder =
      new RevstackVendorJoinQueryBuilder<RevstackVendorModel>(
        RevstackVendorModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
