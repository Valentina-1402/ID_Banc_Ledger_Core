import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export type SessionAndTermInfoType = {
  session: object;
  term: object;
};

export type InvoiceTransactionInfoType = {
  txId: string;
  txRef: string;
};

@LedgerTable({
  tableName: 'schoolable_pay_k12_invoices',
})
export default class SchoolablePayK12InvoicesModel extends BaseModel {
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
  classroomId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  termId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  sessionAndTermInfo: SessionAndTermInfoType;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  schoolablePayId: string;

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

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  invoicePaid: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isAchieved: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  achievedBy: string;
}
