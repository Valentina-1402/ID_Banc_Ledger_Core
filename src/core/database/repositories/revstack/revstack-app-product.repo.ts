import RevstackAppProductModel from '../../models/revstack-app-product.model';
import { ModelRepository } from '../repository';

export class RevstackAppProductRepository extends ModelRepository<RevstackAppProductModel> {
  constructor() {
    super(RevstackAppProductModel.name, RevstackAppProductModel.tableName);
    this.initFields(RevstackAppProductModel);
  }
}
