import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_invoice_items',
})
export default class SchoolablePayInvoiceItemsModel extends BaseModel {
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
  invoiceItemId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  itemSnapshot: object;
}
