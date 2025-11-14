import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_payment_links_orders_transactions',
})
export default class SchoolablePayPaymentLinkOrdersTransactionsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  paymentLinkId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  orderId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  amountPaid: number;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  transactionId: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  memo: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isManual: boolean;
}
