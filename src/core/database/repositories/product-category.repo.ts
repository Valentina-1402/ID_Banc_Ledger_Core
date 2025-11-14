import ProductCategoryModel from '../models/product-category.model';
import { ModelRepository } from './repository';

export class ProductCategoryRepository extends ModelRepository<ProductCategoryModel> {
  constructor() {
    super(
      ProductCategoryModel.name,
      ProductCategoryModel.tableName ?? 'product_categories',
    );
    this.initFields(ProductCategoryModel);
  }
}
