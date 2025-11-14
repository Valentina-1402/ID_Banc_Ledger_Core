import {
  AllowNull,
  Column,
  DataType,
  Default,
  Unique,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'product_categories',
})
export default class ProductCategoryModel extends BaseModel {
  @Unique(true)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Default(true)
  @Column({ type: DataType.BOOLEAN })
  active: boolean;
}
