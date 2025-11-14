import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_payment_links_products',
})
export default class SchoolablePayPaymentLinkProductsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  paymentLinkId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  productId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  paymentLinkGroupId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isMandatory: boolean;
}
