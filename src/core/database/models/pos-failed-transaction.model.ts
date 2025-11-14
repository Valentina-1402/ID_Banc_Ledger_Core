import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'pos_failed_transactions',
})
export default class PosFailedTransactionModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  posProfileId: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  outflowWalletId: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  inflowWalletId: string;

  @AllowNull(false)
  @Column({ type: DataType.FLOAT })
  amount: number;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  terminalId: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  userId: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  memo?: string;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  metaData: any;
}
