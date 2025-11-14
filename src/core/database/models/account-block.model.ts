import { Column, DataType, ForeignKey, HasMany } from 'sequelize-typescript';
import { AccountBlockStatus } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import JournalModel from './journal.model';
import LedgerAccountModel from './ledger-account.model';

@LedgerTable({
  tableName: 'account_blocks',
})
export default class AccountBlockModel extends BaseModel {
  @ForeignKey(() => LedgerAccountModel)
  @Column({
    type: DataType.UUID,
  })
  accountId: string;

  @Column({
    type: DataType.BOOLEAN,
  })
  isCurrentBlock: boolean;

  @Column({
    type: DataType.ENUM({ values: Object.values(AccountBlockStatus) }),
  })
  status!: string;

  @Column({
    type: DataType.INTEGER,
  })
  blockSize!: number;

  @Column({
    type: DataType.INTEGER,
  })
  transactionsCount!: number;

  @HasMany(() => JournalModel)
  journalEntries: JournalModel[];
}
