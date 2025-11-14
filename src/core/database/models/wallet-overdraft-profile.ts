import { Column, DataType, AllowNull, Default } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'wallet_overdraft_profiles',
})
export default class WalletOverdraftProfileModel extends BaseModel {
  @Column
  name: string;

  @AllowNull(true)
  @Column
  description?: string;

  @AllowNull(false)
  @Column({ type: DataType.INTEGER })
  moratoriumPeriod: number;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  interestRate: number;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  negativeLimit: number;

  @AllowNull(true)
  @Column
  overdraftPoolWalletId?: string;

  @AllowNull(true)
  @Column
  interestRevenueWalletId?: string;

  @AllowNull(true)
  @Column
  callbackUrl?: string;
}
