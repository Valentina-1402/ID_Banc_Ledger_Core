import { Column, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'wallet_report_summaries',
})
export default class WalletReportSummaryModel extends BaseModel {
  @AllowNull(false)
  @Column
  organizationId: string;

  @AllowNull(false)
  @Column
  openingBalance: number;

  @AllowNull(false)
  @Column
  closingBalance: number;

  @AllowNull(false)
  @Column
  totalCredits: number;

  @AllowNull(false)
  @Column
  totalDebits: number;

  @AllowNull(false)
  @Column
  cummulativeCredits: number;

  @AllowNull(false)
  @Column
  cummulativeDebits: number;

  @AllowNull(false)
  @Column
  totalWalletCount: number;

  @AllowNull(false)
  @Column
  transactionsCount: number;

  @AllowNull(false)
  @Column
  cummulativeTransactionsCount: number;

  @AllowNull(false)
  @Column
  reportDate: string;
}
