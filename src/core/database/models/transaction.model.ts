import { Column, DataType, AllowNull, HasMany } from 'sequelize-typescript';
import { TransactionStatus } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import JournalModel from './journal.model';

@LedgerTable({
  tableName: 'transactions',
})
export default class TransactionModel extends BaseModel {
  @Column({
    type: DataType.ENUM({ values: Object.values(TransactionStatus) }),
  })
  status!: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  description?: string;

  @HasMany(() => JournalModel)
  journals: JournalModel[];
}
