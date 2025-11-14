import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_USER_TYPE
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_users',
})
export default class IbsUserModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_USER_TYPE) }),
  })
  userRole: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  emailVerified: boolean;
}
