import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import InvoiceModel from './invoice.model';

@LedgerTable({
  tableName: 'revstack_invoice_items',
})
export default class RevstackInvoiceItemsModel extends BaseModel {
  @ForeignKey(() => InvoiceModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  discount: object;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  tax: object;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSON,
  })
  productSnapshot: object;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  itemDetails: string;

  @AllowNull(false)
  @Column({
    type: DataType.INTEGER,
  })
  quantity: number;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  itemRate: number;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;

  @BelongsTo(() => InvoiceModel)
  invoice: InvoiceModel;
}
