import {
  Column,
  DataType,
  Default,
  AllowNull,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import PosSettlementGroupModel from './pos-settlement-group.model';
import PosVendorModel from './pos-vendor.model';

@LedgerTable({
  tableName: 'pos_vendor_settlement_approvals',
})
export default class PosVendorSettlementApprovalModel extends BaseModel {
  @Default(false)
  @Column
  isApproved: boolean;

  @Default(false)
  @Column
  isCompleted: boolean;

  @ForeignKey(() => PosSettlementGroupModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  settlementGroupId: string;

  @ForeignKey(() => PosVendorModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  vendorId: string;

  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  approvedBy?: string;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  metaInfo?: any;
}
