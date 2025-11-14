import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'invoice_activities',
})
export default class InvoiceActivitiesModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  activity: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  userId: string;
}
