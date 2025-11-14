import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import LittleAppOrganizationModel from './little-app-organizations.model';
import OrganizationModel from './organization.model';
import SchoolablePaySchoolModel from './schoolablepay-schools.model';
import { SchoolTypes } from 'src/apps/schoolablepay/schoolablepay.service';

@LedgerTable({
  tableName: 'little_app_school_bridge',
})
export default class LittleAppSchoolBridgeModel extends BaseModel {
  @ForeignKey(() => SchoolablePaySchoolModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @ForeignKey(() => LittleAppOrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  littleOrganizationId: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolableOrganizationId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(SchoolTypes) }),
  })
  schoolType: string;
}
