import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  BelongsTo,
  DefaultScope,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import {
  organizationMemberRole,
  organizationMemberStatus,
  ORGANIZATION_MEMBER_ROLE,
  ORGANIZATION_MEMBER_STATUS,
} from '../../types/enums';
import OrganizationModel from './organization.model';
import UserModel from './user.model';
import { LedgerTable } from '../base-model/custom-decorator';

export interface IOrganizationMember {
  userId?: string;
  organizationId: string;
  role: ORGANIZATION_MEMBER_ROLE;
  status: ORGANIZATION_MEMBER_STATUS;
  email: string;
  firstName: string;
  lastName: string;
}

@LedgerTable({
  tableName: 'organization_members',
})
export default class OrganizationMemberModel
  extends BaseModel
  implements IOrganizationMember
{
  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
    defaultValue: null,
  })
  userId: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  appId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: organizationMemberRole }),
  })
  role: ORGANIZATION_MEMBER_ROLE;

  @BelongsTo(() => UserModel)
  user?: UserModel;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: organizationMemberStatus }),
  })
  status: ORGANIZATION_MEMBER_STATUS;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  email: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  firstName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  lastName: string;
}
