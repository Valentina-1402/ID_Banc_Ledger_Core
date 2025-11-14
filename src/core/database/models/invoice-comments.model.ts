import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'invoice_comments',
})
export default class InvoiceCommentsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  comment: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
