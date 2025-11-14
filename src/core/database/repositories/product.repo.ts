import { FilterQueryOrder } from 'src/core/types/types';
import ProductModel from '../models/product.model';
import { ProductJoinQueryBuilder } from './joins/product.builder';
import { ModelRepository } from './repository';
import { RevstackProductJoinQueryBuilder } from './joins/revstack-product.builder';

export class ProductRepository extends ModelRepository<ProductModel> {
  constructor() {
    super(ProductModel.name, ProductModel.tableName ?? 'products');
    this.initFields(ProductModel);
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
  ): ProductJoinQueryBuilder<ProductModel> {
    const queryBuilder = new ProductJoinQueryBuilder<ProductModel>(
      ProductModel.tableName,
    );

    return queryBuilder.query(input);
  }

  revstackQuery(
    input:
      | {
          order?: FilterQueryOrder;
          pageSize?: number;
          pageNumber?: number;
          filter?: Record<string, unknown>;
        }
      | undefined,
  ): RevstackProductJoinQueryBuilder<ProductModel> {
    const queryBuilder = new RevstackProductJoinQueryBuilder<ProductModel>(
      ProductModel.tableName,
    );

    return queryBuilder.query(input);
  }
}
