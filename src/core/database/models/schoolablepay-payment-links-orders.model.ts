import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export enum PAYMENT_LINK_ORDER_STATUS {
  PAID = "paid",
  CANCELLED = "cancelled",
  PENDING = 'pending',
  DELIVERED = 'delivered',
}

@LedgerTable({
  tableName: 'schoolable_pay_payment_links_orders',
})
export default class SchoolablePayPaymentLinkOrdersModel extends BaseModel {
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
  studentId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  classroomId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  termId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
    defaultValue: PAYMENT_LINK_ORDER_STATUS.PENDING,
  })
  status: string;

  @AllowNull(true)
  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  family: object;
}
