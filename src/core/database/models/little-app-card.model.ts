import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import NfcCardsModel from './nfc-cards.model';
import WalletModel from './wallet.model';

@LedgerTable({
  tableName: 'little_nfc_cards',
})
export default class LittleNfcCardModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  littleUserId?: string;

  @ForeignKey(() => NfcCardsModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  cardId: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId?: string;
}
