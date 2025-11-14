import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'little_app_payment_links',
})
export default class LittleAppPaymentLinksModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  paymentLinkId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  littleOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;
}
