import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import FamilyModel from './family.model';
import {
  IBS_ROLE_PRIVILEGE_STATUS,
  IBS_USER_TYPE
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_user_privileges',
})
export default class IbsUserPrivilegeModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  privilegeId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsUserId: string;

  @AllowNull(false)
  @Column({
    type:  DataType.ENUM({ values: Object.values(IBS_ROLE_PRIVILEGE_STATUS) }),
    defaultValue: IBS_ROLE_PRIVILEGE_STATUS.ACTIVE,
  })
  status: IBS_ROLE_PRIVILEGE_STATUS;
}
