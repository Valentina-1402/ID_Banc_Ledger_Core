import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_WALLET_TRANSACTION_CATEGORY_STATUS
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_wallet_transaction_categories',
})
export default class IbsWalletTransactionCategoryModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT
  })
  categoryTitle: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_WALLET_TRANSACTION_CATEGORY_STATUS) }),
  })
  status: string;
}
