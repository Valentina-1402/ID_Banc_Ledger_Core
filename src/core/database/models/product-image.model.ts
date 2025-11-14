import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import ProductModel from './product.model';

@LedgerTable({
  tableName: 'product_images',
})
export default class ProductImageModel extends BaseModel {
  @Column({
    type: DataType.STRING,
  })
  url: string;

  @ForeignKey(() => ProductModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @BelongsTo(() => ProductModel)
  product: ProductModel;
}
