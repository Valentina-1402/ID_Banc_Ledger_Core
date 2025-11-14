import {
  Column,
  DataType,
  AllowNull,
  Unique,
  Default,
  ForeignKey,
  HasMany,
  DefaultScope,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import UserModel from './user.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  orgVerificationStatus,
  ORG_VERIFICATION_STATUS,
  registrationType,
  REGISTRATION_TYPE,
} from '../../types/enums';
import OrganizationMemberModel from './organization-member.model';

export interface IOrganization {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  state: string;
  lga: string;
  category: string;
  employeeSize: number;
  cacRegistrationNumber: string;
  buildingNumber: string;
  ownerId: string;
  city: string;
  country: string;
  verifiedAt: string;
  verifiedBy: string;
  website: string;
  type: REGISTRATION_TYPE;
  verificationStatus: ORG_VERIFICATION_STATUS;
  businessCode: string;
  createdAt: string;
  logoUrl?: string;
  updatedAt?: string;
}

@DefaultScope(() => ({
  include: [
    {
      model: OrganizationMemberModel,
      attributes: [
        'role',
        'id',
        'userId',
        'firstName',
        'lastName',
        'email',
        'status',
      ],
    },
  ],
}))
@LedgerTable({
  tableName: 'organizations',
})
export default class OrganizationModel
  extends BaseModel
  implements IOrganization
{
  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  name: string;

  @Default(false)
  @Column
  isVerified: boolean;

  @Unique
  @AllowNull(true)
  @Column({ type: DataType.STRING })
  email: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  phone: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  address: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  state: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  lga: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  category: string;

  @AllowNull(true)
  @Column({ type: DataType.BIGINT })
  employeeSize: number;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  cacRegistrationNumber: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  businessCode: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  buildingNumber: string;

  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(true)
  @Column
  city: string;

  @AllowNull(true)
  @Column
  country: string;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  verifiedAt: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  verifiedBy: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  website: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: registrationType }),
  })
  type: REGISTRATION_TYPE;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  logoUrl?: string;

  @Default(ORG_VERIFICATION_STATUS.PENDING)
  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: orgVerificationStatus }),
  })
  verificationStatus: ORG_VERIFICATION_STATUS;

  @AllowNull(true)
  @Unique
  @Column({ type: DataType.STRING })
  shortCode?: string;

  @HasMany(() => OrganizationMemberModel)
  members: OrganizationMemberModel[];
}
