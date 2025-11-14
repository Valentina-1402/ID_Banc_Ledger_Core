import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import RevstackAppOrganizationModel from './revstack-app-organization.model';

@LedgerTable({
  tableName: 'revstack_users',
})
export default class RevstackAppUserModel extends BaseModel {
  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  email: string;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isTwoFaVerified: boolean;

  @ForeignKey(() => RevstackAppOrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  revstackOrganizationId?: string;

  @BelongsTo(() => UserModel)
  user: UserModel;
}
