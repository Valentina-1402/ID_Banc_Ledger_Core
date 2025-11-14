import { FilterQueryOrder } from 'src/core/types/types';
import RevstackLocationsModel from '../../models/revstack-locations.model';
import { ModelRepository } from '../repository';
import { RevstackLocationBuilder } from '../joins/revstack-locations.builder';

export default class RevstackAppLocationsRepository extends ModelRepository<RevstackLocationsModel> {
  constructor() {
    super(RevstackLocationsModel.name, RevstackLocationsModel.tableName);
    this.initFields(RevstackLocationsModel);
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
  ): RevstackLocationBuilder<RevstackLocationsModel> {
    const queryBuilder = new RevstackLocationBuilder<RevstackLocationsModel>(
      RevstackLocationsModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
