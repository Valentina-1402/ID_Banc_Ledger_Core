import { BaseModel } from '../base-model/base.model';
import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import RevstackAppOrganizationModel from './revstack-app-organization.model';
import RevstackAppUserModel from './revstack-app-user.model';

export interface CUSTOMER {
  id: string;
  organizationId: string;
  groupId: string;
  userId: string;
  type: 'individual' | 'business';
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: Date;
}

@LedgerTable({
  tableName: 'revstack_customers',
})
export default class RevstackCustomerModel
  extends BaseModel
  implements RevstackCustomerModel
{
  @ForeignKey(() => RevstackAppOrganizationModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  groupId: string;

  @ForeignKey(() => UserModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @ForeignKey(() => RevstackAppUserModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  issuer: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  issuerName: string;

  @Column({
    type: DataType.ENUM('individual', 'business'),
    allowNull: true,
  })
  type: 'individual' | 'business';

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  name: string;

  @Column({
    type: DataType.ENUM('male', 'female'),
    allowNull: true,
  })
  gender: 'male' | 'female';

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  phone: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  nin: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  bvn: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isKycVerified: boolean;

  @BelongsTo(() => UserModel, 'userId')
  user: UserModel;
}
