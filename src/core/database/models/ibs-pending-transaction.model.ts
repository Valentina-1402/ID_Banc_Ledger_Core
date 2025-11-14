import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_PENDING_TRANSACTION_STATUS,
  IBS_TRANSFER_TYPE,
IBS_WALLET_TYPE
} from 'src/core/types/enums/index';



@LedgerTable({
  tableName: 'ibs_pending_transactions',
})
export default class IbsPendingTransactionModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  initiatorIbsUserId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  approverIbsUserId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  truncatorIbsUserId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  fromAccountNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  toAccountNumber: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  toAccountName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankCode: string;

  @AllowNull(false)
  @Column({ type: DataType.FLOAT })
  amount: number;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_TRANSFER_TYPE) }),
  })
  transferType: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_PENDING_TRANSACTION_STATUS) }),
  })
  status: string;
}
