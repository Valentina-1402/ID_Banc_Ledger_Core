import {
    Column,
    DataType,
    AllowNull,
    ForeignKey,
    Default,
    Unique,
  } from 'sequelize-typescript';
  import { LedgerLienStatus } from '../../../core/types/enums';
  import { BaseModel } from '../base-model/base.model';
  import { LedgerTable } from '../base-model/custom-decorator';
  import ChartOfAccountModel from './chart-of-account.model';
    
  @LedgerTable({
    tableName: 'ledger_liens',
  })
  export default class LedgerLienModel extends BaseModel {
    @ForeignKey(() => ChartOfAccountModel)
    @AllowNull(false)
    @Column
    accountNumber: string;

    @Default(0)
    @Column({
      type: DataType.FLOAT,
    })
    lienAmount: number;
  
    @Column({
      type: DataType.ENUM({ values: Object.values(LedgerLienStatus) }),
    })
    status!: LedgerLienStatus;
  
    @Unique
    @AllowNull(true)
    @Column
    lienReference: string;

    @AllowNull(false)
    @Column({
      type: DataType.TEXT,
    })
    memo?: string;
  }
  