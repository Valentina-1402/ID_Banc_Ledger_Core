import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import ProductModel from './product.model';

@LedgerTable({ tableName: 'revstack_products' })
export default class RevstackAppProductModel
  extends BaseModel
  implements RevstackAppProductModel
{
  @ForeignKey(() => ProductModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  productId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  revstackOrganizationId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  vendorId: string;

  @BelongsTo(() => ProductModel)
  product: ProductModel;
}
