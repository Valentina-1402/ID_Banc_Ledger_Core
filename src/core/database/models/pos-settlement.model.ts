import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Default,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import PosSettlementGroupModel from './pos-settlement-group.model';
import { POS_TRANSACTION_SETTLEMENT_STATUS } from 'src/core/types/enums/pos.enums';
import PosVendorModel from './pos-vendor.model';

@LedgerTable({
  tableName: 'pos_settlements',
})
export default class PosSettlementModel extends BaseModel {
  @ForeignKey(() => PosSettlementGroupModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  settlementGroupId: string;

  @ForeignKey(() => PosVendorModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  vendorId?: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  period: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  ownerId: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  terminalId: string;

  @AllowNull(false)
  @Column({ type: DataType.FLOAT })
  amount: number;

  @AllowNull(false)
  @Column({ type: DataType.INTEGER })
  transactionsCount: number;

  @Column({
    type: DataType.ENUM({
      values: Object.values(POS_TRANSACTION_SETTLEMENT_STATUS),
    }),
    defaultValue: POS_TRANSACTION_SETTLEMENT_STATUS.PENDING,
  })
  status: POS_TRANSACTION_SETTLEMENT_STATUS;

  @Default('little_app')
  @AllowNull(false)
  @Column({ type: DataType.STRING })
  label?: string;
}
