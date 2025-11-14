import {
    Column,
    AllowNull,
    Unique,
    DataType,
  } from 'sequelize-typescript';
  import { BaseModel } from '../base-model/base.model';
  import { LedgerTable } from '../base-model/custom-decorator';
  import { TAG_TYPE } from 'src/core/types/enums';
  
  @LedgerTable({
    tableName: 'tags',
  })
  export default class TagModel extends BaseModel {
    @Unique
    @Column
    name: string;
  
    @AllowNull(true)
    @Column
    description?: string;
  
    @Column({
      type: DataType.ENUM({ values: Object.values(TAG_TYPE) }),
    })
    type: TAG_TYPE;
  }
  