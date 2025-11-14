import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import OrganizationModel from './organization.model';
import ProductCategoryModel from './product-category.model';
import {
  Product_Inventory_Type,
  Product_Status,
  Product_Type,
} from 'src/core/types/enums/product.enums';
import ProductImageModel from './product-image.model';
import ProductOptionModel from './product-option.model';
import ProductVariantModel from './product-variant.model';

@LedgerTable({
  tableName: 'products',
})
export default class ProductModel extends BaseModel {
  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @ForeignKey(() => ProductCategoryModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  categoryId: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(Product_Type) }),
  })
  type: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(Product_Inventory_Type) }),
  })
  inventoryType: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @Column({
    type: DataType.STRING,
  })
  description: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(Product_Status) }),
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

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  delivered: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  isPhysicalProduct: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  displayOnShop: boolean;

  @HasMany(() => ProductImageModel)
  images: ProductImageModel[];

  @HasMany(() => ProductOptionModel)
  options: ProductOptionModel[];

  @HasMany(() => ProductVariantModel)
  variants: ProductVariantModel[];

  @BelongsTo(() => OrganizationModel)
  organization: OrganizationModel;

  @Column({
    type: DataType.BIGINT,
    defaultValue: 0,
    allowNull: true,
  })
  quantitiesSold: number;
}
