import ProductVariantModel from '../models/product-variant.model';
import { ModelRepository } from './repository';

export class ProductVariantRepository extends ModelRepository<ProductVariantModel> {
  constructor() {
    super(
      ProductVariantModel.name,
      ProductVariantModel.tableName ?? 'product_variants',
    );
    this.initFields(ProductVariantModel);
  }
}
