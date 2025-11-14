import { Column, AllowNull, Unique } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'virtual_wallet_balances',
})
export default class VirtualWalletBalanceModel extends BaseModel {
  @AllowNull(true)
  @Column
  appId?: string;

  @Unique
  @Column
  walletId: string;

  @Column
  ownerId: string;

  @Unique
  @Column
  accountNumber: string;

  @Unique
  @Column
  ledgerAccountNumber: string;

  @AllowNull(true)
  @Column
  payrollAppId?: string;

  @AllowNull(true)
  @Column
  organizationId?: string;

  @AllowNull(false)
  @Column
  balance: number;
}
