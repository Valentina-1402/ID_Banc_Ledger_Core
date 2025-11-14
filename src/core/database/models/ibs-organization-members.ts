import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { IBS_USER_TYPE } from 'src/core/types/enums/index';

export enum IBS_MEMBER_STATUS {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  INVITED = 'invited',
  REJECTED = 'rejected',
}

@LedgerTable({
  tableName: 'ibs_organization_members',
})
export default class IbsOrganizationMemberModel extends BaseModel {
  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @Column({
    allowNull: true,
    type: DataType.UUID,
  })
  ibsUserId: string;

  @Column({
    allowNull: false,
    type: DataType.ENUM({ values: Object.values(IBS_USER_TYPE) }),
  })
  role: IBS_USER_TYPE;

  @Column({
    allowNull: false,
    type: DataType.ENUM({ values: Object.values(IBS_MEMBER_STATUS) }),
    defaultValue: 'pending',
  })
  status: IBS_MEMBER_STATUS;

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
