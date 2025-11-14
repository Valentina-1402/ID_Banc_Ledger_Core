import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_semesters',
})
export default class SchoolablePaySemestersModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  semesterName: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  semesterAlias: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive: boolean;
}
