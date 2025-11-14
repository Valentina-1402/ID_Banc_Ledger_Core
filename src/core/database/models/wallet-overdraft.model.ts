import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Unique,
  Default,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { WalletOverdraftStatus } from '../../../core/types/enums';
import WalletModel from './wallet.model';
import UserModel from './user.model';
import WalletOverdraftProfileModel from './wallet-overdraft-profile';

@LedgerTable({
  tableName: 'wallet_overdrafts',
})
export default class WalletOverdraftModel extends BaseModel {
  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @ForeignKey(() => WalletOverdraftProfileModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  profileId?: string;

  @AllowNull(true)
  @Column({ type: DataType.FLOAT })
  negativeLimit?: number;

  @AllowNull(true)
  @Column({ type: DataType.FLOAT })
  interestRate?: number;

  @AllowNull(true)
  @Column({ type: DataType.INTEGER })
  moratoriumPeriod?: number;

  @Unique
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  overdraftLedgerAccountNumber: string;

  @Unique
  @AllowNull(false)
  @Column({ type: DataType.STRING })
  accruedInterestLedgerAccountNumber: string;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  overdraftBalance: number;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  interestBalance: number;

  @AllowNull(false)
  @Default(true)
  @Column({ type: DataType.BOOLEAN })
  shouldAccrueInterest: boolean;

  @Column({
    type: DataType.ENUM({ values: Object.values(WalletOverdraftStatus) }),
  })
  status!: WalletOverdraftStatus;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  lastRepaymentDate?: string;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  overdraftActivated: boolean;
}
