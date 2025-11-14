import {
  Column,
  DataType,
  AllowNull,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { WalletOverdraftSessionStatus } from '../../types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import WalletOverdraftModel from './wallet-overdraft.model';

@LedgerTable({
  tableName: 'wallet_overdraft_sessions',
})
export default class WalletOverdraftSessionModel extends BaseModel {
  @ForeignKey(() => WalletOverdraftModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletOverdraftId: string;

  @Column({
    type: DataType.ENUM({
      values: Object.values(WalletOverdraftSessionStatus),
    }),
  })
  status!: WalletOverdraftSessionStatus;

  @AllowNull(false)
  @Column({
    type: DataType.DATE,
  })
  moratoriumStartDate: Date;

  @AllowNull(false)
  @Column({
    type: DataType.DATE,
  })
  moratoriumEndDate: Date;

  @AllowNull(true)
  @Column({
    type: DataType.DATE,
  })
  lastInterestAccruedDate?: Date;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  interestRate: number;
}
