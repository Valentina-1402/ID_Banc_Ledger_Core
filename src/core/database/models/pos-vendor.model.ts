import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import PosTerminalProfileModel from './pos-profile.model';

@LedgerTable({
  tableName: 'pos_vendors',
})
export default class PosVendorModel extends BaseModel {
  @ForeignKey(() => PosTerminalProfileModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  posProfileId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  description?: string;

  @Column({ type: DataType.JSONB })
  settlementAccount: any;
}
