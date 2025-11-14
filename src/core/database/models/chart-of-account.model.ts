import { Column, DataType, Unique } from 'sequelize-typescript';
import { LedgerAccountType } from '../../../core/types/enums';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'chart_of_accounts',
})
export default class ChartOfAccountModel extends BaseModel {
  @Unique(true)
  @Column
  name: string;

  @Unique(true)
  @Column
  accountNumber: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(LedgerAccountType) }),
  })
  type!: string;

  @Column({
    type: DataType.TEXT,
  })
  description: string;
}
