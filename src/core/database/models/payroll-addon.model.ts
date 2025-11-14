import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import PayrollModel from './payroll.model';

@LedgerTable({
  tableName: 'payroll_addons',
})
export default class PayrollAddonModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  description: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @AllowNull(true)
  @ForeignKey(() => PayrollModel)
  @Column({
    type: DataType.UUID,
  })
  payrollId: string;

  @AllowNull(true)
  @ForeignKey(() => UserModel)
  @Column({
    type: DataType.UUID,
  })
  userId?: string;
}
