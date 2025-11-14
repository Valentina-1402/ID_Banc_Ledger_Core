import {
  AllowNull,
  Column,
  DataType,
  Default,
  HasMany,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  POS_OWNER_TYPE,
  POS_SETTLEMENT_FREQUENCY,
} from 'src/core/types/enums/pos.enums';
import PosTerminalModel from './pos-terminal.model';

@LedgerTable({
  tableName: 'pos_terminal_profiles',
})
export default class PosTerminalProfileModel extends BaseModel {
  @Column({
    type: DataType.ENUM({ values: Object.values(POS_OWNER_TYPE) }),
  })
  ownerType: POS_OWNER_TYPE;

  @Column({
    type: DataType.ENUM({ values: Object.values(POS_SETTLEMENT_FREQUENCY) }),
  })
  settlementFrequency: POS_SETTLEMENT_FREQUENCY;

  @Column({ type: DataType.JSON })
  settlementAccount: any;

  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @Column({
    type: DataType.STRING,
  })
  appId?: string;

  @HasMany(() => PosTerminalModel)
  posTerminals: PosTerminalModel[];

  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull
  @Default('Profile')
  @Column({
    type: DataType.STRING,
  })
  description?: string;
}
