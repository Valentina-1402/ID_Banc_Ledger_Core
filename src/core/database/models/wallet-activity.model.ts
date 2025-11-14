import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'wallet_activities',
})
export default class WalletActivityModel extends BaseModel {
  @Column
  internalAccountId: string;

  @Column
  activityName: string;

  @Column
  description: string;

  @Column
  type: string;

  @Column
  eventId: string;

  @Column
  organizationWalletSummaryId: string;

  @Column
  organizationId: string;

  @Column({
    type: DataType.BIGINT,
  })
  activityDate: string;

  @AllowNull(true)
  @Column
  crdr?: string;

  @AllowNull(true)
  @Column(DataType.JSON)
  senderReceiverInfo?: any;

  @AllowNull(true)
  @Column(DataType.JSONB)
  metaInfo?: any;

  @AllowNull(true)
  @Column
  transactionId?: string;

  @AllowNull(true)
  @Column
  amount?: number;

  @AllowNull(true)
  @Column
  balance?: number;
}
