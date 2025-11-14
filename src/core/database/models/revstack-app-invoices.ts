import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import InvoiceModel from './invoice.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackVendorModel from './vendor.model';

@LedgerTable({
  tableName: 'revstack_invoice',
})
export default class RevstackAppInvoiceModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  revstackUserId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  groupId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  userId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  customerId: string;

  @ForeignKey(() => RevstackVendorModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  vendorId: string;

  @ForeignKey(() => InvoiceModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  invoiceId: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  revstackOrganizationId: string;

  @BelongsTo(() => InvoiceModel)
  invoice: InvoiceModel;

  @BelongsTo(() => RevstackVendorModel)
  vendor: RevstackVendorModel;
}
