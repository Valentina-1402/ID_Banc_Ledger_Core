import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_sessions',
})
export default class SchoolablePaySessionModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  sessionName: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  sessionAlias: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isPast: boolean;
}
