import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePaySchoolModel from './schoolablepay-schools.model';

@LedgerTable({
  tableName: 'schoolable_pay_groups',
})
export default class SchoolablePayGroupsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  groupName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  groupDescription: string;

  @ForeignKey(() => SchoolablePaySchoolModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
