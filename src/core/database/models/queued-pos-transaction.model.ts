import {
    AllowNull,
    Column,
    DataType,
    Unique,
  } from 'sequelize-typescript';
  import { BaseModel } from '../base-model/base.model';
  import { LedgerTable } from '../base-model/custom-decorator';
  import { QUEUED_POS_TRANSACTION_STATUS, QUEUED_POS_TRANSACTION_TYPE } from 'src/core/types/enums/pos.enums';
  
  @LedgerTable({
    tableName: 'queued_pos_transactions',
  })
  export default class QueuedPosTransactionModel extends BaseModel {
    @Unique
    @AllowNull(false)
    @Column({
      type: DataType.STRING,
    })
    shortId: string;

    @AllowNull(false)
    @Column({ type: DataType.STRING })
    jobTag: string;
  
    @AllowNull(true)
    @Column({
      type: DataType.UUID,
    })
    organizationId?: string;
  
    @AllowNull(true)
    @Column({
      type: DataType.STRING,
    })
    organizationName?: string;

    @AllowNull(true)
    @Column({
      type: DataType.STRING,
    })
    terminalId?: string;

    @AllowNull(true)
    @Column({ type: DataType.STRING })
    cardPan?: string;

    @AllowNull(true)
    @Column({ type: DataType.STRING })
    accountNumber?: string;

    @Column({
        type: DataType.FLOAT,
    })
    amount: number;

    @Column({
        type: DataType.ENUM({ values: Object.values(QUEUED_POS_TRANSACTION_STATUS) }),
    })
    status: QUEUED_POS_TRANSACTION_STATUS;
  
    @AllowNull(true)
    @Unique
    @Column({ type: DataType.STRING })
    sessionId?: string;

    @AllowNull(true)
    @Column({ type: DataType.STRING })
    memo?: string;

    @Column({
        type: DataType.ENUM({ values: Object.values(QUEUED_POS_TRANSACTION_TYPE) }),
      })
    transactionType: QUEUED_POS_TRANSACTION_TYPE;
  
    @AllowNull(true)
    @Column({
      type: DataType.STRING,
    })
    appId?: string;
  
    @AllowNull(false)
    @Column({ type: DataType.JSONB })
    txMetaData: any;

    @AllowNull(true)
    @Column({ type: DataType.JSONB })
    responsePayload?: any;
  }
  