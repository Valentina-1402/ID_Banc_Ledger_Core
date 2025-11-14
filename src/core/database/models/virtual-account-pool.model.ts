import { Column, Unique, DataType, Default } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'virtual_account_pools',
})
export default class VirtualAccountPoolModel extends BaseModel {
  @Unique
  @Column
  virtualAccountNumber: string;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isInUse!: boolean;

  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive!: boolean;
}
