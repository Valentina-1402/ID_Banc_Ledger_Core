import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import WalletModel from './wallet.model';
import UserModel from './user.model';
import OrganizationModel from './organization.model';
import { CardStatus } from 'src/core/types/enums/cards.enums';

@LedgerTable({
  tableName: 'nfc_cards',
})
export default class NfcCardsModel extends BaseModel {
  @Default('little_smart')
  @Column({
    allowNull: false,
  })
  scheme?: string;

  @Default('little')
  @Column({
    allowNull: false,
  })
  issuer?: string;

  @Default('physical')
  @Column({
    allowNull: false,
  })
  type?: string;

  @ForeignKey(() => UserModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId?: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @ForeignKey(() => WalletModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId?: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  pan: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    unique: true,
  })
  serialNumber?: string;

  @BelongsTo(() => WalletModel, 'walletId')
  wallet?: WalletModel;

  @BelongsTo(() => UserModel, 'userId')
  user?: UserModel;

  @BelongsTo(() => OrganizationModel, 'organizationId')
  organization?: OrganizationModel;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardStatus) }),
    allowNull: false,
  })
  status: CardStatus;

  @Column({
    allowNull: true,
  })
  dateAssigned?: string;
}
