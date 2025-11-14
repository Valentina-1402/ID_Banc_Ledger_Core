import { Column, AllowNull, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import IposTerminalModel from './ipos-terminal.model';
import { IPOS_CHARGE_PROFILE_TYPE } from 'src/core/types/enums/pos.enums';
import { ChargeProfileChannels } from 'src/core/types/models/pos.representation';

@LedgerTable({
  tableName: 'ipos_charge_profiles',
})
export default class IposChargeProfileModel extends BaseModel {
  @ForeignKey(() => IposTerminalModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  iposId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  virtualAccountProfileId?: string;

  @Column
  name: string;

  @AllowNull(true)
  @Column
  description?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(IPOS_CHARGE_PROFILE_TYPE) }),
  })
  type: IPOS_CHARGE_PROFILE_TYPE;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  chargeWalletId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  channels?: ChargeProfileChannels;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  chargeStructure?: any;
}
