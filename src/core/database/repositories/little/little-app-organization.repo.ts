import { ModelRepository } from '../repository';
import LittleAppOrganizationModel from '../../models/little-app-organizations.model';
import { LittleAppOrganizationJoinQueryBuilder } from '../joins/little-app-organization.builder';
import { FilterQueryOrder } from 'src/core/types/types';

export class LittleAppOrganizationRepository extends ModelRepository<LittleAppOrganizationModel> {
  constructor() {
    super(
      LittleAppOrganizationModel.name,
      LittleAppOrganizationModel.tableName,
    );
    this.initFields(LittleAppOrganizationModel);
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
  ): LittleAppOrganizationJoinQueryBuilder<LittleAppOrganizationModel> {
    const queryBuilder =
      new LittleAppOrganizationJoinQueryBuilder<LittleAppOrganizationModel>(
        LittleAppOrganizationModel.tableName,
      );

    return queryBuilder.query(input);
  }
}
