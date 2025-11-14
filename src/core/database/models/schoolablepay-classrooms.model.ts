import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_pay_classrooms',
})
export default class SchoolablePayClassroomsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  classroomName: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  sessionId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  parentId: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  description: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isArchieved: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isParent: boolean;
}
