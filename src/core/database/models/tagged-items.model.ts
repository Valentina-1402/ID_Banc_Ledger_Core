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
    tableName: 'tagged_items',
  })
  export default class TaggedItemModel extends BaseModel {
    @Column({ type: DataType.STRING })
    itemId!: string;

    @Column({ type: DataType.STRING })
    tagId!: string;
  }
  