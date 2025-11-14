import { Column, DataType, ForeignKey, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import LedgerAccountModel from './ledger-account.model';
import TransactionModel from './transaction.model';

@LedgerTable({
  tableName: 'block_meta',
})
export default class BlockMetaModel extends BaseModel {
  @ForeignKey(() => LedgerAccountModel)
  @Column({
    type: DataType.UUID,
  })
  accountId: string;

  @Column({
    type: DataType.INTEGER,
  })
  blockTxLimit: number;

  @ForeignKey(() => TransactionModel)
  @Column({
    type: DataType.UUID,
  })
  transitionTxId: string;

  @Column({
    type: DataType.BIGINT,
  })
  openingDate: string;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  closingDate?: string;
}
