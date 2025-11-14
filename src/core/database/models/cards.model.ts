import {
  CardIssuer,
  CardProvider,
  CardSpendChannel,
  CardType,
  CardStatus,
  CardScheme,
  ICard,
} from 'src/core/types/enums/cards.enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { BelongsTo, Column, DataType } from 'sequelize-typescript';
import WalletModel from './wallet.model';
import UserModel from './user.model';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'cards',
})
export default class CardsModel extends BaseModel implements ICard {
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  appId: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  walletId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  expiryMonth: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  expiryYear: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  pan: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  serialNumber: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardIssuer) }),
    allowNull: false,
  })
  issuer: CardIssuer;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardProvider) }),
    allowNull: false,
  })
  provider: CardProvider;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardSpendChannel) }),
    allowNull: false,
  })
  spendChannels: CardSpendChannel;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardType) }),
    allowNull: false,
  })
  type: CardType;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardStatus) }),
    allowNull: false,
  })
  status: CardStatus;

  @Column({
    type: DataType.ENUM({ values: Object.values(CardScheme) }),
    allowNull: false,
  })
  scheme: CardScheme;

  @BelongsTo(() => WalletModel, 'walletId')
  wallet: WalletModel;

  @BelongsTo(() => UserModel, 'userId')
  user: UserModel;

  @BelongsTo(() => OrganizationModel, 'organizationId')
  organization: OrganizationModel;
}
