import {
  Column,
  Default,
  AllowNull,
  Unique,
  DataType,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { TRANSACTION_CHARGE_TYPE } from 'src/core/types/enums';

@LedgerTable({
  tableName: 'transaction_charges',
})
export default class TransactionChargeModel extends BaseModel {
  @Unique
  @Column
  name: string;

  @AllowNull(true)
  @Column
  description?: string;

  @Default(0)
  @Column
  amount: number;

  @AllowNull(true)
  @Column
  appId?: string;

  @Default(TRANSACTION_CHARGE_TYPE.FLAT_CHARGE)
  @Column({
    type: DataType.ENUM({ values: Object.values(TRANSACTION_CHARGE_TYPE) }),
  })
  type: TRANSACTION_CHARGE_TYPE;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  metaData?: any;
}
