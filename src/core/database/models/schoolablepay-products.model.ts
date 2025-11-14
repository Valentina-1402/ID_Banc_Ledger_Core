import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_products',
})
export default class SchoolablePayProductsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;
}
