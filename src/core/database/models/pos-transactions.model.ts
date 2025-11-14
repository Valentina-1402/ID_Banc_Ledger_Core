import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
  Unique,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { POS_TRANSACTION_STATUS } from 'src/core/types/enums/pos.enums';
import WalletModel from './wallet.model';
import PosTerminalCallbackModel from './pos-callback.model';
import PosSettlementGroupModel from './pos-settlement-group.model';
import PosVendorModel from './pos-vendor.model';

@LedgerTable({
  tableName: 'pos_transactions',
})
export default class PosTransactionModel extends BaseModel {
  @Column({
    type: DataType.ENUM({ values: Object.values(POS_TRANSACTION_STATUS) }),
  })
  status: POS_TRANSACTION_STATUS;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  posTerminalId: string;

  @ForeignKey(() => PosSettlementGroupModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  settlementGroupId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  posProfileId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @AllowNull(true)
  @Unique
  @Column({ type: DataType.STRING })
  externalRef?: string;

  @ForeignKey(() => PosTerminalCallbackModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  callbackId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  cardPan: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  qrCode?: string;

  @AllowNull(false)
  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  transactionVerified: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  appId?: string;

  @ForeignKey(() => PosVendorModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  vendorId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  walletTxRef?: string;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  metaData?: any;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  recieptPrint?: any;
}
