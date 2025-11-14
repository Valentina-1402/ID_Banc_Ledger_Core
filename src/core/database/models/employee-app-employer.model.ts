import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { NubanWalletInformationType } from './employee-app-employee.model';

@LedgerTable({
  tableName: 'employee_app_employers',
})
export default class EmployeeAppEmployerModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  appId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  utilityBill: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  fullName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  address: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  email: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  phone: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  state: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  walletInformation: NubanWalletInformationType;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
