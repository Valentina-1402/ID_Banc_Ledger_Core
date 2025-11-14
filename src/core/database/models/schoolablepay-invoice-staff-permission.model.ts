import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePayStaffModel from './schoolablepay-staffs.model';

@LedgerTable({
  tableName: 'schoolable_pay_invoice_staff_permission',
})
export default class SchoolablePayInvoiceStaffPermissionModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @ForeignKey(() => SchoolablePayStaffModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  staffId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  canApprove: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  canRequestUpdate: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  canUpdate: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  canDelete: boolean;
}
