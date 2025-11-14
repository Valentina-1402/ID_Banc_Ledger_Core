/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  AllowNull,
  Column,
  DataType,
  ForeignKey,
  Unique,
} from 'sequelize-typescript';
import {
  PaymentMethod,
  WalletTransactionStatus,
  WalletTransactionType,
} from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'wallet_transactions',
})
export default class WalletTransactionModel extends BaseModel {
  @Column
  customerName: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(WalletTransactionType) }),
  })
  type!: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(WalletTransactionStatus) }),
  })
  status!: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(PaymentMethod) }),
  })
  paymentMethod!: string;

  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  memo?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  fromAccountNumber?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  toAccountNumber?: string;

  @AllowNull(true)
  @ForeignKey(() => OrganizationModel)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  ownerId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  externalRef?: string;

  @Unique
  @AllowNull(true)
  @Column({ type: DataType.STRING })
  clientRef?: string;

  @Unique
  @AllowNull(true)
  @Column({ type: DataType.STRING })
  chargeTxId?: string;

  @AllowNull(true)
  @Unique
  @Column({ type: DataType.STRING })
  shortTxRef?: string;

  @AllowNull(true)
  @Unique
  @Column({ type: DataType.STRING })
  reversedTxId?: string;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  txMetaData?: any;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  callbackMetaData?: any;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  externalAccountDetail?: any;

  @Unique
  @AllowNull(true)
  @Column({ type: DataType.STRING })
  sessionId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  posSettlementTag?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  externalWalletProvider?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  attachmentUrl?: string;

  @AllowNull(true)
  @Column({ type: DataType.TEXT })
  comment?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  category?: string;
}
