import {
  Column,
  DataType,
  AllowNull,
  ForeignKey,
  HasMany,
  Default,
} from 'sequelize-typescript';
import { LedgerAccountStatus, LedgerBook } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import AccountBlockModel from './account-block.model';
import ChartOfAccountModel from './chart-of-account.model';

// https://dbdiagram.io/d/63fbdc9f296d97641d83db21

@LedgerTable({
  tableName: 'ledger_accounts',
})
export default class LedgerAccountModel extends BaseModel {
  @ForeignKey(() => ChartOfAccountModel)
  @AllowNull(false)
  @Column
  accountNumber: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LedgerAccountStatus) }),
  })
  status!: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LedgerBook) }),
  })
  book!: string;

  @Column({
    type: DataType.TEXT,
  })
  particular: string;

  @AllowNull(true)
  @Column
  ownerId?: string;

  @AllowNull(true)
  @Column
  label?: string;

  @ForeignKey(() => AccountBlockModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  currentActiveBlockId: string;

  @Column({
    type: DataType.INTEGER,
  })
  blockCount: number;

  @HasMany(() => AccountBlockModel)
  blocks: AccountBlockModel[];

  @Default(0)
  @Column({
    type: DataType.FLOAT,
  })
  lienBalance: number;
}
