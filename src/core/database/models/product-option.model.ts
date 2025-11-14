import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import ProductModel from './product.model';
import ProductOptionValueModel from './product-option-value.model';

@LedgerTable({
  tableName: 'product_options',
})
export default class ProductOptionModel extends BaseModel {
  @ForeignKey(() => ProductModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @BelongsTo(() => ProductModel)
  product: ProductModel;

  @HasMany(() => ProductOptionValueModel)
  optionValues: ProductOptionValueModel[];
}
