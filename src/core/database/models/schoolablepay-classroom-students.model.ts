import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePaySchoolModel from './schoolablepay-schools.model';
import SchoolablePayStudentModel from './schoolablepay-students.model';
import SchoolablePayClassroomsModel from './schoolablepay-classrooms.model';

@LedgerTable({
  tableName: 'schoolable_pay_classroom_students',
})
export default class SchoolablePayClassroomStudentsModel extends BaseModel {
  @ForeignKey(() => SchoolablePayStudentModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  studentId: string;

  @ForeignKey(() => SchoolablePaySchoolModel)
  @AllowNull(true)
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

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  classroomSnapshot: object;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  studentSnapshot: object;
}
