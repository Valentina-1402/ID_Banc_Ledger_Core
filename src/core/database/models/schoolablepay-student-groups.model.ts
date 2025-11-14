import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePaySchoolModel from './schoolablepay-schools.model';
import SchoolablePayStudentModel from './schoolablepay-students.model';
import SchoolablePayGroupsModel from './schoolablepay-groups.model';

@LedgerTable({
  tableName: 'schoolable_pay_students_groups',
})
export default class SchoolablePayStudentGroupsModel extends BaseModel {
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

  @ForeignKey(() => SchoolablePayGroupsModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  groupId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  groupSnapshot: object;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  studentSnapshot: object;
}
