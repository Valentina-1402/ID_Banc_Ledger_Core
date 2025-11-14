import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_WALLET_TRANSACTION_CATEGORY_STATUS
} from 'src/core/types/enums/index';

@LedgerTable({
  tableName: 'ibs_transaction_memo',
})
export default class IbsWalletTransactionMemoModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  transactionId: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT
  })
  transactionMemo: string;
}
