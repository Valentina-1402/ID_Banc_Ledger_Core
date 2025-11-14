import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import InvoiceModel from './invoice.model';
import RevstackVendorModel from './vendor.model';
import RevstackAppOrganizationModel from './revstack-app-organization.model';
import ProductModel from './product.model';
import InvoiceItemsModel from './invoice-items.model';
import RevstackCustomerModel from './revstack-app-customer.model';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
  REFUNDED = 'refunded',
}
export const orderStatus = [
  'pending',
  'confirmed',
  'delivered',
  'cancelled',
  'returned',
  'refunded',
];
@LedgerTable({
  tableName: 'revstack_orders',
})
export default class RevstackAppOrdersModel extends BaseModel {
  @ForeignKey(() => RevstackAppOrganizationModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  userId: string; // revstack user id

  @ForeignKey(() => RevstackCustomerModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  customerId: string; // revstack customer id or organization id

  @ForeignKey(() => RevstackVendorModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  vendorId: string;

  @ForeignKey(() => InvoiceModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  invoiceId: string;

  @ForeignKey(() => ProductModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  productId: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  quantity: number;

  @Column({
    type: DataType.DECIMAL,
    allowNull: false,
  })
  amount: number;

  @ForeignKey(() => InvoiceItemsModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  invoiceItemId: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  deliveryDate: Date;

  @Column({
    type: DataType.ENUM,
    values: Object.values(OrderStatus),
    allowNull: false,
    defaultValue: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @BelongsTo(() => InvoiceModel)
  invoice: InvoiceModel;

  @BelongsTo(() => RevstackVendorModel)
  vendor: RevstackVendorModel;

  @BelongsTo(() => ProductModel)
  product: ProductModel;

  @BelongsTo(() => InvoiceItemsModel)
  invoiceItem: InvoiceItemsModel;

  @BelongsTo(() => RevstackCustomerModel)
  customer: RevstackCustomerModel;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderConfirmedDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderDeliveredDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderCancelledDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderReturnedDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderRefundedDate: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  orderReturnedReason: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  orderProcessedDate: Date;
}
