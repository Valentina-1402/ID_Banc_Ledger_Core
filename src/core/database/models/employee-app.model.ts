import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'employee_app',
})
export default class EmployeeAppModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  appName: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  logo: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  description: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationEmail: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  phoneNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  address: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  apiKey: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  secretKey: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  webHookUrl: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  webHookSecretKey: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  status: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
