import {
  Column,
  DataType,
  Unique,
  Default,
  AllowNull,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'otp',
})
export default class OtpModel extends BaseModel {
  @Unique
  @Column
  otpCode: string;

  @Default(false)
  @Column
  isVerified: boolean;

  @Column({
    type: DataType.BIGINT,
  })
  expiryTime!: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  otpChannel: string;
}
