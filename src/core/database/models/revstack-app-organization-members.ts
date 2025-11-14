import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import RevstackAppUserModel from './revstack-app-user.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackAppOrganizationModel from './revstack-app-organization.model';

export enum REVSTACK_MEMBER_ROLES {
  PM = 'project manager',
  TECHNICAL_LEAD = 'technical lead',
  PRODUCT_DESIGNER = 'product designer',
  ACCOUNTANT = 'accountant',
  MARKETER = 'marketer',
  HR = 'human resources',
  SALES = 'sales',
  ADMIN = 'admin',
  OWNER = 'owner',
  DEVELOPER = 'developer',
  MEMBER = 'member',
}

export enum REVSTACK_MEMBER_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
}

export interface IRevstackAppOrganizationMembersModel {
  revstackOrganizationId: string;
  revstackUserId: string;
  role: REVSTACK_MEMBER_ROLES;
  status?: REVSTACK_MEMBER_STATUS;
}

@LedgerTable({
  tableName: 'revstack_organization_members',
})
export default class RevstackAppOrganizationMembersModel
  extends BaseModel
  implements RevstackAppOrganizationMembersModel
{
  @ForeignKey(() => RevstackAppOrganizationModel)
  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  revstackOrganizationId: string;

  @ForeignKey(() => RevstackAppUserModel)
  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  revstackUserId: string;

  @Column({
    allowNull: false,
    type: DataType.ENUM({ values: Object.values(REVSTACK_MEMBER_ROLES) }),
  })
  role: REVSTACK_MEMBER_ROLES;

  @Column({
    allowNull: false,
    type: DataType.ENUM({ values: ['active', 'inactive', 'pending'] }),
    defaultValue: 'pending',
  })
  status: REVSTACK_MEMBER_STATUS;

  @BelongsTo(() => RevstackAppUserModel)
  user: RevstackAppUserModel;

  @BelongsTo(() => RevstackAppOrganizationModel)
  organization: RevstackAppOrganizationModel;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  email: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  firstName: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  lastName: string;
}
