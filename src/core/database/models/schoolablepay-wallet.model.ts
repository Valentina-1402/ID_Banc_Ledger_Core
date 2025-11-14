import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import WalletModel from './wallet.model';
import { SCHOOLABLE_PAY_WALLET_TYPE } from 'src/core/types/enums/schoolablepay.app.enum';

@LedgerTable({
  tableName: 'schoolable_pay_wallets',
})
export default class SchoolablePayWalletModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  ownerId: string;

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
  baseWalletId?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(SCHOOLABLE_PAY_WALLET_TYPE) }),
  })
  type: SCHOOLABLE_PAY_WALLET_TYPE;
}
