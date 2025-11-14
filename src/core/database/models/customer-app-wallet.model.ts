import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackCustomerModel from './revstack-app-customer.model';
import RevstackAppWalletModel from './revstack-app-wallet.model';
import WalletModel from './wallet.model';

@LedgerTable({
  tableName: 'customer_app_wallets',
})
export default class CustomerAppWalletModel extends BaseModel {
  @ForeignKey(() => WalletModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @ForeignKey(() => RevstackAppWalletModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  revstackWalletId: string;

  @AllowNull(false)
  @ForeignKey(() => RevstackCustomerModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  customerId: string;
}
