import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import WalletModel from './wallet.model';
import RevstackAppUserModel from './revstack-app-user.model';
import {
  REVSTACK_WALLET_OWNER_TYPE,
  revstackWalletOwnerType,
} from 'src/core/types/enums';
import RevstackAppOrganizationModel from './revstack-app-organization.model';
import RevstackLocationsModel from './revstack-locations.model';

@LedgerTable({
  tableName: 'revstack_wallets',
})
export default class RevstackAppWalletModel extends BaseModel {
  @ForeignKey(() => WalletModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @ForeignKey(() => RevstackAppUserModel)
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  revstackOwnerId: string;

  @ForeignKey(() => RevstackAppOrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  revstackOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: revstackWalletOwnerType }),
  })
  type: REVSTACK_WALLET_OWNER_TYPE;
}
