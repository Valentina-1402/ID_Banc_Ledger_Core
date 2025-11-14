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
  tableName: 'invoice_items',
})
export default class InvoiceItemsModel extends BaseModel {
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

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  variantId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  productSnapshot: object;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  variantSnapshot: object;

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
