import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export enum SCHOOL_GROUPS_AUTH_TYPES {
  PARENT = 'parent',
  BOTH = 'both',
  SELF = 'self',
}

@LedgerTable({
  tableName: 'schoolable_pay_school_groups',
})
export default class SchoolablePaySchoolGroupsModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  parentSchoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive: boolean;

  @Column({
    allowNull: false,
    type: DataType.ENUM({ values: Object.values(SCHOOL_GROUPS_AUTH_TYPES) }),
    defaultValue: SCHOOL_GROUPS_AUTH_TYPES.BOTH,
  })
  authType: string;
}
