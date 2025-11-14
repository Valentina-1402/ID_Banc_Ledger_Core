import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export enum PAYMENT_LINK_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}
@LedgerTable({
  tableName: 'schoolable_pay_payment_links',
})
export default class SchoolablePayPaymentLinksModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  description: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  termId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  images: object;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  classroomId: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: Object.values(PAYMENT_LINK_STATUS) }),
  })
  status: string;
}
