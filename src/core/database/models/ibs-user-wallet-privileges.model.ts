import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import FamilyModel from './family.model';
import {
  IBS_USER_WALLET_PRIVILEGE_STATUS
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_user_wallet_privileges',
})
export default class IbsUserWalletPrivilegeModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  ibsUserId: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canInitiateTransaction: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canApproveTransaction: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  canCancelTransaction: boolean;

  @AllowNull(false)
  @Column({
    type:  DataType.ENUM({ values: Object.values(IBS_USER_WALLET_PRIVILEGE_STATUS) }),
    defaultValue: IBS_USER_WALLET_PRIVILEGE_STATUS.ACTIVE,
  })
  status: IBS_USER_WALLET_PRIVILEGE_STATUS;
}
