import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import WalletModel from './wallet.model';
import LittleAppUserModel from './little-app-user.model';

@LedgerTable({
  tableName: 'little_card_payments',
})
export default class LittleCardPaymentsModel extends BaseModel {
  @ForeignKey(() => LittleAppUserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  littleUserId: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  accountNumber: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  parentAccountNumber: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  internalAccountNumber: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  cardPriceSnapshot: object;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  amountDebitted: number;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  successful: boolean;
}
