import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Default,
} from 'sequelize-typescript';
import { WalletOverdraftTransactionStatus } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import WalletOverdraftModel from './wallet-overdraft.model';
import WalletOverdraftSessionModel from './wallet-overdraft-session.model';
import WalletOverdraftProfileModel from './wallet-overdraft-profile';

@LedgerTable({
  tableName: 'wallet_overdraft_transactions',
})
export default class WalletOverdraftTransactionModel extends BaseModel {
  @ForeignKey(() => WalletOverdraftModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletOverdraftId: string;

  @ForeignKey(() => WalletOverdraftSessionModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletOverdraftSessionId: string;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.FLOAT })
  amount: number;

  @Column({
    type: DataType.ENUM({
      values: Object.values(WalletOverdraftTransactionStatus),
    }),
  })
  status!: WalletOverdraftTransactionStatus;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  memo?: string;

  @ForeignKey(() => WalletOverdraftProfileModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletOverdraftProfileId?: string;
}
