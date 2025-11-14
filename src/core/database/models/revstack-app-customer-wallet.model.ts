import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import WalletModel from './wallet.model';
import RevstackCustomerModel from './revstack-app-customer.model';

export enum CUSTOMER_WALLET_OWNER {
  CUSTOMER = 'customer',
  ORGANIZATION = 'organization',
}

@LedgerTable({ tableName: 'revstack_customer_wallets' })
export default class CustomerWalletModel
  extends BaseModel
  implements CustomerWalletModel
{
  @ForeignKey(() => RevstackCustomerModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  customerId: string;

  @ForeignKey(() => WalletModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  walletId: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  userId: string;

  @Column({
    type: DataType.ENUM({ values: ['customer', 'organization'] }),
    allowNull: true,
  })
  owner: CUSTOMER_WALLET_OWNER;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isDefault: boolean;

  @BelongsTo(() => RevstackCustomerModel)
  customer: RevstackCustomerModel;

  @BelongsTo(() => WalletModel)
  wallet: WalletModel;
}
