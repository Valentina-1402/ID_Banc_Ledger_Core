import { Column, AllowNull, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { VirtualAccountSettlementSetting } from 'src/core/types/models/virtual-account.representation';

@LedgerTable({
  tableName: 'virtual_account_profiles',
})
export default class VirtualAccountProfileModel extends BaseModel {
  @Column
  name: string;

  @Column
  settlementAccountNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  secretKey: string;

  @Column({ type: DataType.JSON })
  settlementSetting: VirtualAccountSettlementSetting;

  @AllowNull(true)
  @Column
  organizationId?: string;

  @AllowNull(true)
  @Column
  userId?: string;

  @AllowNull(true)
  @Column
  dynamicChargeProfileId?: string;

  @AllowNull(true)
  @Column
  staticChargeProfileId?: string;
}
