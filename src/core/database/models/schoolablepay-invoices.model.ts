import { AllowNull, Column, DataType, Default } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export type SessionAndSemesterInfoType = {
  sessionId: string;
  semesterId: string;
};

export type InvoiceTransactionInfoType = {
  txId: string;
  txRef: string;
};

@LedgerTable({
  tableName: 'schoolable_pay_invoices',
})
export default class SchoolablePayInvoicesModel extends BaseModel {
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
  @Column({
    type: DataType.UUID,
  })
  courseId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSON,
  })
  sessionAndSemesterInfo: SessionAndSemesterInfoType;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolableStudentReg: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  schoolablePayId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  baseInvoice: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.NUMBER,
  })
  numberOfInstalment: number;

  @AllowNull(true)
  @Column({
    type: DataType.NUMBER,
  })
  baseAmount: number;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  transactionInfo: InvoiceTransactionInfoType;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  invoiceStatus: string;
}
