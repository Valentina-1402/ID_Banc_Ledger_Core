import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import LittleAppUserModel from './little-app-user.model';

@LedgerTable({
  tableName: 'little_app_new_card_requests',
})
export default class LittleNewCardRequestsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolName: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  childFirstName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  childLastName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  childPassport: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM('male', 'female', 'other'),
  })
  childGender: string;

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
  childWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  childUserId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('id_card', 'nfc_card'),
  })
  cardType: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('pending', 'ready_to_onboard', 'ready_to_print', 'printed', 'dispatched', 'delivered'),
    defaultValue: 'pending',
  })
  onboardingStatus: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('paid', 'pending'),
  })
  paymentStatus: string;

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
    type: DataType.STRING,
    allowNull: true,
  })
  parentEmailAddress: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  parentPhoneNumber: string;

  @Column({
    type: DataType.ENUM('boarder', 'day'),
    allowNull: false,
  })
  studentType: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  cardPan: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  class: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
  })
  cardHolderPaid: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
  })
  cardHolderChargeSpecified: boolean;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  cardHolderCharge: number;
}
