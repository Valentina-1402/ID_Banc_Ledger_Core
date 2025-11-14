import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePayK12InvoicesModel from './schoolablepay-k12-invoices.model';

@LedgerTable({
  tableName: 'schoolable_pay_k12_invoice_payments',
})
export default class SchoolablePayK12InvoicePaymentsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @ForeignKey(() => SchoolablePayK12InvoicesModel)
  @Column({
    type: DataType.UUID,
  })
  schoolInvoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  amountPaid: number;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  txId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  txRef: string;
}
