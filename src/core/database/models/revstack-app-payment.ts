import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export interface RevstackAppPayment {
  id: string;
  revstackUserId: string;
  organizationId: string;
  revstackOrganizationId: string;
  amountReceived: number;
  bankCharge?: number;
  paymentMethod: string;
  paymentReference: string;
  paymentDate: Date;
  attachment: string;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

@LedgerTable({
  tableName: 'revstack_payments',
})
export default class RevstackAppPaymentModel
  extends BaseModel
  implements RevstackAppPaymentModel
{
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  customerId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  vendorId: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: false,
  })
  amountReceived: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
  })
  bankCharge?: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  paymentMethod: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  paymentReference: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  paymentDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  attachment: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  invoiceId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  productId: string;
}
