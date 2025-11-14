import { ModelRepository } from './repository';
import IposPriceProfileModel from '../models/ipos-charge-profile.model';
import { FilterQueryOrder } from 'src/core/types/types';
import { IposPriceProfileJoinQueryBuilder } from './joins/ipos-price-profile.builder';

export class IposPriceProfileRepository extends ModelRepository<IposPriceProfileModel> {
  constructor() {
    super(IposPriceProfileModel.name, IposPriceProfileModel.tableName);
    this.initFields(IposPriceProfileModel);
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
  ): IposPriceProfileJoinQueryBuilder<IposPriceProfileModel> {
    const queryBuilder =
      new IposPriceProfileJoinQueryBuilder<IposPriceProfileModel>(
        IposPriceProfileModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
