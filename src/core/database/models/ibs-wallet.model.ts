import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
IBS_WALLET_TYPE
} from 'src/core/types/enums/index';

export type WalletSnapshotType = {
  accountNumber: string;
  nubanAccountNumber: string;
  accountName: string;
};

@LedgerTable({
  tableName: 'ibs_wallets',
})
export default class IbsWalletModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_WALLET_TYPE) }),
  })
  ibsWalletType: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  walletSnapshot: WalletSnapshotType;
}
