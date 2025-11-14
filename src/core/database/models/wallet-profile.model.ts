import { Column, DataType, AllowNull, HasMany, Unique } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'wallet_profile',
})
export default class WalletProfileModel extends BaseModel {
  @AllowNull(false)
  @Column({
      type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Unique
  @Column({
      type: DataType.STRING,
  })
  tag?: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  description?: string;

  @AllowNull(true)
  // @Unique
  @Column({
      type: DataType.STRING,
  })
  kycId?: string;
}
