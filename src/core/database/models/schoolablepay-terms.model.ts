import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePaySessionModel from './schoolablepay-sessions.model';

@LedgerTable({
  tableName: 'schoolable_pay_terms',
})
export default class SchoolablePayTermModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  termName: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @ForeignKey(() => SchoolablePaySessionModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  termAlias: string;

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
