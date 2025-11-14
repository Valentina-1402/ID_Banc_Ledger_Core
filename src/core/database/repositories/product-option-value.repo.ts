import ProductOptionValueModel from '../models/product-option-value.model';
import { ModelRepository } from './repository';

export class ProductOptionValueRepository extends ModelRepository<ProductOptionValueModel> {
  constructor() {
    super(
      ProductOptionValueModel.name,
      ProductOptionValueModel.tableName ?? 'product_option_values',
    );
    this.initFields(ProductOptionValueModel);
  }
}
