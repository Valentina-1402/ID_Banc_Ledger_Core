import {
  Column,
  AllowNull,
  Unique,
  DataType,
  Default,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { VIRTUAL_ACCOUNT_SESSION_TYPE } from 'src/core/types/enums';

@LedgerTable({
  tableName: 'virtual_account_sessions',
})
export default class VirtualAccountSessionModel extends BaseModel {
  @Column
  accountName: string;

  @Column
  virtualAccountNumber: string;

  @AllowNull(true)
  @Unique
  @Column
  externalSessionId?: string;

  @AllowNull(true)
  @Column
  appId?: string;

  @AllowNull(true)
  @Column
  settlementAccountNumber?: string;

  @Column
  virtualAccountProfileId: string;

  @Column({
    type: DataType.ENUM({
      values: Object.values(VIRTUAL_ACCOUNT_SESSION_TYPE),
    }),
  })
  type!: VIRTUAL_ACCOUNT_SESSION_TYPE;

  @AllowNull(true)
  @Column
  amount?: number;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  expirationTime?: string;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isUsed!: boolean;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isExpired!: boolean;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isBlocked!: boolean;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  inflowMetaData?: any;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  settlementMetaData?: any;

  @AllowNull(true)
  @Column
  callbackUrl?: string;
}
