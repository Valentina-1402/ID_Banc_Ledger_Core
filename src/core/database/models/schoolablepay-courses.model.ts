import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_courses',
})
export default class SchoolablePayCourseModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  courseName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  courseCode: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  courseDescription: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isArchieved: boolean;
}
