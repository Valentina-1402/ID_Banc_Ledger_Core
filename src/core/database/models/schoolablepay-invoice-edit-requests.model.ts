import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';

@LedgerTable({
  tableName: 'schoolable_pay_invoice_edit_requests',
})
export default class SchoolablePayInvoiceEditRequestModel extends BaseModel {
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

  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  approvedBy: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  approved: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  dateApproved: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  payload: object;
}
