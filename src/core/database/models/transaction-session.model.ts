import {
    Column,
    Default,
    AllowNull,
    Unique,
    DataType,
  } from 'sequelize-typescript';
  import { BaseModel } from '../base-model/base.model';
  import { LedgerTable } from '../base-model/custom-decorator';
  
  @LedgerTable({
    tableName: 'transaction_sessions',
  })
  export default class TransactionSessionModel extends BaseModel {
    @Unique
    @Column
    sessionId: string;

    @AllowNull(false)
    @Column
    sessionEntity: string;

    @Default(false)
    @Column
    isClosed: boolean;
  
    @AllowNull(true)
    @Column
    description?: string;
  
    @AllowNull(true)
    @Column
    appId?: string;
  
    @AllowNull(true)
    @Column({ type: DataType.JSONB })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    metaData?: any;
  }
  