import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import { BaseModel } from '../base-model/base.model';
import OrganizationModel from './organization.model';
import AccessLocationModel from './access-location.model';

@LedgerTable({
  tableName: 'checkins_checkouts',
})
export default class CheckInCheckOutModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  type: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accessLocationName: string;

  @ForeignKey(() => AccessLocationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  accessLocationId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  userName: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationName: string;

  @Default(new Date().getTime().toString())
  @Column({
    type: DataType.BIGINT,
  })
  timeStamp: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  appId?: string;
}
