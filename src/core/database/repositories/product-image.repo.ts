import ProductImageModel from '../models/product-image.model';
import { ModelRepository } from './repository';

export class ProductImageRepository extends ModelRepository<ProductImageModel> {
  constructor() {
    super(
      ProductImageModel.name,
      ProductImageModel.tableName ?? 'product_images',
    );
    this.initFields(ProductImageModel);
  }
}
