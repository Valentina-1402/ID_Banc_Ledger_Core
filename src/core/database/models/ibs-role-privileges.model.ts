import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import FamilyModel from './family.model';
import {
  IBS_ROLE_PRIVILEGE_STATUS,
  IBS_USER_TYPE
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_role_privileges',
})
export default class IbsRolePrivilegeModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_USER_TYPE) }),
  })
  userRole: IBS_USER_TYPE;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  privilegeSlug: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canCreate: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canRead: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canUpdate: boolean;

  @AllowNull(false)
  @Column({
    type:  DataType.ENUM({ values: Object.values(IBS_ROLE_PRIVILEGE_STATUS) }),
    defaultValue: false,
  })
  status: IBS_ROLE_PRIVILEGE_STATUS;
}
