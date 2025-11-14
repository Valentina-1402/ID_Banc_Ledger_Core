import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import ProductModel from './product.model';
import {
  Product_Inventory_Type,
  Product_Variant_Status,
} from 'src/core/types/enums/product.enums';

@LedgerTable({
  tableName: 'product_variants',
})
export default class ProductVariantModel extends BaseModel {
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

  @Column({
    type: DataType.ENUM({ values: Object.values(Product_Inventory_Type) }),
  })
  inventoryType: string;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
  })
  optionValues: string[];

  @Column({
    type: DataType.STRING,
  })
  imageUrl: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(Product_Variant_Status) }),
  })
  status: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  price: string;

  @Column({
    type: DataType.INTEGER,
  })
  availableQuantity: number;

  @Column({
    type: DataType.INTEGER,
  })
  maximumOrder: number;

  @Column({
    type: DataType.INTEGER,
  })
  minimumOrder: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  lowStock: number;

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  delivered: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  displayOnShop: boolean;

  @BelongsTo(() => ProductModel)
  product: ProductModel;
}
