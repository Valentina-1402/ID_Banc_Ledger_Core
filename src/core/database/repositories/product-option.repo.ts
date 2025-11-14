import ProductOptionModel from '../models/product-option.model';
import { ModelRepository } from './repository';

export class ProductOptionRepository extends ModelRepository<ProductOptionModel> {
  constructor() {
    super(
      ProductOptionModel.name,
      ProductOptionModel.tableName ?? 'product_options',
    );
    this.initFields(ProductOptionModel);
  }
}
