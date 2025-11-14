import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import PayrollBeneficiaryModel from './payroll-beneficiary.model';
import { PayBreakdownSnapshot } from 'src/core/types/models/payroll.representation';
import PayrollModel from './payroll.model';

@LedgerTable({
  tableName: 'payroll_slips',
})
export default class PayrollSlipModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.JSON,
  })
  payBreakdowns: PayBreakdownSnapshot[];

  @AllowNull(false)
  @ForeignKey(() => PayrollModel)
  @Column({
    type: DataType.UUID,
  })
  payrollId: string;

  @AllowNull(false)
  @ForeignKey(() => PayrollBeneficiaryModel)
  @Column({
    type: DataType.UUID,
  })
  payrollBeneficiaryId: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  grossPay: number;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  netPay: number;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  externalDisbursement: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  internalDisbursement: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  internalDisbursementTransactionId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  externalDisbursementTransactionId?: string;

  @AllowNull(false)
  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  shouldBePaid: boolean;
}
