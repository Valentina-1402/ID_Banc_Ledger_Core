import {
  AllowNull,
  Column,
  DataType,
  ForeignKey,
  Unique,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { POS_TERMINAL_TYPE } from 'src/core/types/enums/pos.enums';
import PosTerminalProfileModel from './pos-profile.model';

@LedgerTable({
  tableName: 'pos_terminals',
})
export default class PosTerminalModel extends BaseModel {
  @Column({
    type: DataType.ENUM({ values: Object.values(POS_TERMINAL_TYPE) }),
  })
  terminalType: POS_TERMINAL_TYPE;

  @ForeignKey(() => PosTerminalProfileModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  posProfileId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  accountNumber?: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  name: string;

  @AllowNull(false)
  @Unique
  @Column({ type: DataType.STRING })
  terminalId: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  serialNumber?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  terminalPin?: string;
}
