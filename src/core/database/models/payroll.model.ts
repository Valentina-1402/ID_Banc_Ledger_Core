import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import PayrollProfileModel from './payroll-profile.model';
import { PAYROLL_STATUS } from 'src/core/types/enums/payroll.enums';
import { WorkingSnapshot } from 'src/domain/payroll/snapshot/types';

@LedgerTable({
  tableName: 'payrolls',
})
export default class PayrollModel extends BaseModel {
  @AllowNull(true)
  @ForeignKey(() => PayrollProfileModel)
  @Column({
    type: DataType.UUID,
  })
  payrollProfileId: string;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  executed: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
  })
  payrollYear: number;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
  })
  payrollMonth: number;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
  })
  employeeCount: number;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  totalGrossSalary: number;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  totalNetSalary: number;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  taxPaid: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  pensionPaid: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  healthInsurancePaid: boolean;

  @Column({
    type: DataType.ENUM({ values: Object.values(PAYROLL_STATUS) }),
  })
  status: PAYROLL_STATUS;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  executedAt?: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  snapshot?: WorkingSnapshot;
}
