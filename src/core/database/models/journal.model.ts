import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { JournalType } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import AccountBlockModel from './account-block.model';
import TransactionModel from './transaction.model';

@LedgerTable({
  tableName: 'journal_entries',
})
export default class JournalModel extends BaseModel {
  @Column
  name: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(JournalType) }),
  })
  type!: string;

  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @ForeignKey(() => AccountBlockModel)
  @Column({
    type: DataType.UUID,
  })
  blockId: string;

  @ForeignKey(() => TransactionModel)
  @Column({
    type: DataType.UUID,
  })
  transactionId: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  ownerId?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  memo?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  accountNumber?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  organizationId?: string;
}
