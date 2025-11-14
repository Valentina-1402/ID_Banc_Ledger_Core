import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_schools',
})
export default class SchoolablePaySchoolModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolType: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolSubType: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  schoolName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  webUrl: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  email: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  phoneNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  address: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  apiKey: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  orgId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  status: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
