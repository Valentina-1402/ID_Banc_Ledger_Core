import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_student_family',
})
export default class SchoolablePayStudentFamilyModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  parentId: string;
}
