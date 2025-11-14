import { ModelRepository } from '../repository';
import { FilterQueryOrder } from 'src/core/types/types';
import LittleAppSchoolBridgeModel from '../../models/little-app-school-bridge.model';
import { LittleAppSchoolBridgeJoinQueryBuilder } from '../joins/little-app-school-bridge.builder';

export class LittleAppSchoolBridgeRepository extends ModelRepository<LittleAppSchoolBridgeModel> {
  constructor() {
    super(LittleAppSchoolBridgeModel.name, LittleAppSchoolBridgeModel.tableName);
    this.initFields(LittleAppSchoolBridgeModel);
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
  ): LittleAppSchoolBridgeJoinQueryBuilder<LittleAppSchoolBridgeModel> {
    console.log(input);
    const queryBuilder = new LittleAppSchoolBridgeJoinQueryBuilder<LittleAppSchoolBridgeModel>(
      LittleAppSchoolBridgeModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
