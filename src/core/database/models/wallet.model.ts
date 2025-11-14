import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Unique,
  Default,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import { WalletStatus } from '../../../core/types/enums';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'wallets',
})
export default class WalletModel extends BaseModel {
  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @Unique
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

  @Unique
  @AllowNull(false)
  @Column({ type: DataType.STRING })
  ledgerAccountNumber: string;

  @AllowNull(false)
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  pndEnabled: boolean;

  @Column({
    type: DataType.ENUM({ values: Object.values(WalletStatus) }),
  })
  status!: string;

  @AllowNull(false)
  @Default(0)
  @Column({ type: DataType.INTEGER })
  accountLimit: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  accountName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  currency: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  tag?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  appId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  profileId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  kycId?: string;
}
