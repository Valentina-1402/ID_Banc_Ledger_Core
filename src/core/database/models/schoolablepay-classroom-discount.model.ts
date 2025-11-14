import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePayTermModel from './schoolablepay-terms.model';
import SchoolablePayClassroomsModel from './schoolablepay-classrooms.model';
import InvoiceTaxDiscountModel from './invoice-tax-discount.model';
import SchoolablePaySessionModel from './schoolablepay-sessions.model';

@LedgerTable({
  tableName: 'schoolable_pay_classroom_discounts',
})
export default class SchoolablePayClassroomDiscountModel extends BaseModel {
  @ForeignKey(() => SchoolablePayTermModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  termId: string;

  @ForeignKey(() => SchoolablePaySessionModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @ForeignKey(() => SchoolablePayClassroomsModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  classroomId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @ForeignKey(() => InvoiceTaxDiscountModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  discountId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  discountSnapshot: object;
}
