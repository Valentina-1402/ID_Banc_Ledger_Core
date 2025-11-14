import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import PayrollProfileModel from './payroll-profile.model';
import WalletModel from './wallet.model';

@LedgerTable({
  tableName: 'payroll_beneficiaries',
})
export default class PayrollBeneficiaryModel extends BaseModel {
  @AllowNull(false)
  @ForeignKey(() => UserModel)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  monthlySalary: number;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  bankId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  employeeId?: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledPension: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledNhis: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledNhf: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledTax: boolean;

  @AllowNull(false)
  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive: boolean;

  @AllowNull(false)
  @ForeignKey(() => PayrollProfileModel)
  @Column({
    type: DataType.UUID,
  })
  payrollProfileId: string;

  @AllowNull(false)
  @ForeignKey(() => WalletModel)
  @Column({
    type: DataType.UUID,
  })
  internalWalletId: string;
}
