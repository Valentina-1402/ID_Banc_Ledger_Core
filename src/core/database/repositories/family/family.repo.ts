import { Tables } from 'src/core/constants/tables';
import FamilyModel from '../../models/family.model';
import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import { FamilyJoinQueryBuilder } from '../joins/family.builder';

export class FamilyRepository extends ModelRepository<FamilyModel> {
  constructor() {
    super(FamilyModel.name, FamilyModel.tableName ?? Tables.FAMILY);
    this.initFields(FamilyModel);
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
  ): FamilyJoinQueryBuilder<FamilyModel> {
    const queryBuilder = new FamilyJoinQueryBuilder<FamilyModel>(
      FamilyModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
