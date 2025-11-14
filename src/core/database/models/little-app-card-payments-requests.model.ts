import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import WalletModel from './wallet.model';
import LittleAppUserModel from './little-app-user.model';

@LedgerTable({
  tableName: 'little_card_payments_requests',
})
export default class LittleCardPaymentRequestsModel extends BaseModel {
  @ForeignKey(() => LittleAppUserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  littleUserId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  littleOrganizationId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  txId: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.ENUM('debit', 'credit'),
    allowNull: true,
  })
  cardType: string;

  @Column({
    type: DataType.ENUM('pending', 'failed', 'paid'),
    allowNull: false,
  })
  status: string;

  @Column({
    type: DataType.ENUM('child', 'school'),
    allowNull: false,
  })
  paymentResponsibility: string;

  @AllowNull(true)
  @Column({
    type: DataType.DATE,
  })
  datePaid: Date;


  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  childGender?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  childPassport?: string;
}
