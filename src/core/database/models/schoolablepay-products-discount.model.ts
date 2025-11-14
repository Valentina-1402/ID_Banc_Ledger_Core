import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePayTermModel from './schoolablepay-terms.model';
import SchoolablePayClassroomsModel from './schoolablepay-classrooms.model';
import SchoolablePayGroupsModel from './schoolablepay-groups.model';
import InvoiceTaxDiscountModel from './invoice-tax-discount.model';

@LedgerTable({
  tableName: 'schoolable_pay_products_discount',
})
export default class SchoolablePayProductDiscountModel extends BaseModel {
  @ForeignKey(() => SchoolablePayTermModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  termId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @ForeignKey(() => SchoolablePayClassroomsModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  classroomId: string;

  @ForeignKey(() => InvoiceTaxDiscountModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  discountId: string;

  @ForeignKey(() => SchoolablePayGroupsModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  groupId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  discountApplied: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  type: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  variantId: string;
}
