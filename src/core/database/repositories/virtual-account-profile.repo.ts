import { ModelRepository } from './repository';
import { FilterQueryOrder } from 'src/core/types/types';
import VirtualAccountProfileModel from '../models/virtual-account-profile.model';
import { VirtualAccountProfileJoinQueryBuilder } from './joins/virtual-account-profile.builder';

export class VirtualAccountProfileRepository extends ModelRepository<VirtualAccountProfileModel> {
  modelName = VirtualAccountProfileModel.name;

  constructor() {
    super(
      VirtualAccountProfileModel.name,
      VirtualAccountProfileModel.tableName,
    );
    // this.initFields(VirtualAccountProfileModel, ['secret_key']);
    this.initFields(VirtualAccountProfileModel);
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
  ): VirtualAccountProfileJoinQueryBuilder<VirtualAccountProfileModel> {
    const queryBuilder =
      new VirtualAccountProfileJoinQueryBuilder<VirtualAccountProfileModel>(
        VirtualAccountProfileModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
