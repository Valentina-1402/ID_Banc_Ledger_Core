import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export type WalletInformationType = {
  accountNumber: string;
  ledgerAccountNumber: string;
};

export type NubanWalletInformationType = {
  accountNumber: string;
  nubanAccountNumber: string;
};

export type NfcCardSnapshot = {
  scheme: string;
  issuer: string;
  pan: string;
  serialNumber: string;
};

@LedgerTable({
  tableName: 'employee_app_employees',
})
export default class EmployeeAppEmployeeModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  appId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  employerId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  cardId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  cardSnapshot: NfcCardSnapshot;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  activated: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  walletInformation: WalletInformationType;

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
  firstName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  middleName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  lastName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  bvn: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  grossSalary: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  employeeRole: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  employmentStatus: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  activationStatus: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankCode: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  accountName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
