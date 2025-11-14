import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import PayrollProfileModel from './payroll-profile.model';

@LedgerTable({
  tableName: 'payroll_items',
})
export default class PayrollItemModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  percentage: number;

  @AllowNull(false)
  @ForeignKey(() => PayrollProfileModel)
  @Column({
    type: DataType.UUID,
  })
  payrollProfileId: string;
}
