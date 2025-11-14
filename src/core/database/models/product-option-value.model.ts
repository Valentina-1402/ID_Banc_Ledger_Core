import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import ProductOptionModel from './product-option.model';

@LedgerTable({
  tableName: 'product_option_values',
})
export default class ProductOptionValueModel extends BaseModel {
  @ForeignKey(() => ProductOptionModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  optionId: string;

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @BelongsTo(() => ProductOptionModel)
  option: ProductOptionModel;
}
