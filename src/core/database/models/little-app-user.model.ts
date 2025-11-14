import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import FamilyModel from './family.model';
import {
  LITTLE_APP_USER_ROLE,
  LITTLE_APP_USER_STATUS,
} from 'src/core/types/enums/little.app.enums';
import UserModel from './user.model';
import LittleAppOrganizationModel from './little-app-organizations.model';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'little_app_users',
})
export default class LittleAppUserModel extends BaseModel {
  @ForeignKey(() => FamilyModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @ForeignKey(() => LittleAppOrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  littleOrganizationId?: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LITTLE_APP_USER_ROLE) }),
  })
  userRole: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LITTLE_APP_USER_STATUS) }),
  })
  status: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  deviceToken: string;
  
  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  dob: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  sex: string;
}
