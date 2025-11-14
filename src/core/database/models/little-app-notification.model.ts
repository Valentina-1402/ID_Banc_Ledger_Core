import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import WalletModel from './wallet.model';

@LedgerTable({
  tableName: 'little_app_notification',
})
export default class LittleAppNotificationModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  littleUserId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  phoneNumber: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  message: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  narration: string;

  @AllowNull(true)
  @Column({
    type: DataType.NUMBER,
  })
  amount: number;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  metaApiResponse: object;

  @Column({
    type: DataType.STRING,
  })
  type: string;
}
