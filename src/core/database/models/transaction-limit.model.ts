import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  TransactionLimitInterval,
  TransactionLimitType,
} from 'src/core/types/enums/transaction-limit.enum';

@LedgerTable({
  tableName: 'transaction_limits',
})
export default class TransactionLimitModel extends BaseModel {
  @Column({ type: DataType.STRING })
  targetId!: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(TransactionLimitInterval) }),
  })
  interval!: TransactionLimitInterval;

  @Column({
    type: DataType.ENUM({ values: Object.values(TransactionLimitType) }),
  })
  type!: TransactionLimitType;

  @Column({
    type: DataType.FLOAT,
  })
  amount: number;
}
