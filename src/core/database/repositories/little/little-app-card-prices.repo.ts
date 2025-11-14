import { ModelRepository } from '../repository';
import LittleCardPricesModel from '../../models/little-app-card-prices.model';

export class LittleCardPricesRepository extends ModelRepository<LittleCardPricesModel> {
  constructor() {
    super(LittleCardPricesModel.name, LittleCardPricesModel.tableName);
    this.initFields(LittleCardPricesModel);
  }
}
