import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  Unique,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { WalletProvider } from '../../../core/types/enums';
import WalletModel from './wallet.model';

@LedgerTable({
  tableName: 'wallet_provider_links',
})
export default class WalletProviderLinkModel extends BaseModel {
  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

  @AllowNull(false)
  @Unique
  @Column({ type: DataType.STRING })
  providerAccountNumber: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(WalletProvider) }),
  })
  provider!: string;

  @AllowNull(true)
  @Column(DataType.JSON)
  providerMetaData?: any;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  providerAccountName?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  providerBankName?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  providerBankCode?: string;
}
