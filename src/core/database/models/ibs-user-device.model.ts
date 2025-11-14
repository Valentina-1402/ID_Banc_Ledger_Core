import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_USER_DEVICE_STATUS
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_user_devices',
})
export default class IbsUserDeviceModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsUserId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  deviceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isVerified: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_USER_DEVICE_STATUS) }),
  })
  status: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId?: string;
}
