import {
  Column,
  DataType,
  Default,
  AllowNull,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
// import PosTerminalProfileModel from './pos-profile.model';
import { POS_SETTLEMENT_TYPE } from 'src/core/types/enums/pos.enums';
import UserModel from './user.model';

@LedgerTable({
  tableName: 'pos_settlement_groups',
})
export default class PosSettlementGroupModel extends BaseModel {
  @Default(false)
  @Column
  isCurrent: boolean;

  @Default(false)
  @Column
  isCompleted: boolean;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  posProfileId: string;

  @Default(POS_SETTLEMENT_TYPE.AUTOMATIC)
  @Column({
    type: DataType.ENUM({ values: Object.values(POS_SETTLEMENT_TYPE) }),
  })
  settlementType: POS_SETTLEMENT_TYPE;

  @Default(true)
  @Column
  isApproved: boolean;

  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  approvedBy?: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  ownerId?: string;
}
