import { ModelRepository } from '../repository';
import RevstackAppVirtualBalancAggregationModel from '../../models/revstack-app-virtual-balance-aggregation-model';

export class RevstackAppVirtualBalanceAggregationRepository extends ModelRepository<RevstackAppVirtualBalancAggregationModel> {
  constructor() {
    super(
      RevstackAppVirtualBalancAggregationModel.name,
      RevstackAppVirtualBalancAggregationModel.tableName,
    );
    this.initFields(RevstackAppVirtualBalancAggregationModel);
  }
}
