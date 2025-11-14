import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import WalletModel from './wallet.model';
import { LITTLE_APP_WALLET_TYPE } from 'src/core/types/enums/little.app.enums';

@LedgerTable({
  tableName: 'little_app_wallets',
})
export default class LittleAppWalletModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  littleUserId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  parentWalletId?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LITTLE_APP_WALLET_TYPE) }),
  })
  type: string;
}
