import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType, Unique } from 'sequelize-typescript';
import { APP_STATUS } from 'src/core/types/enums';

@LedgerTable({
  tableName: 'apps',
})
export default class AppModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  description?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(APP_STATUS) }),
  })
  status: APP_STATUS;

  @AllowNull(true)
  @Unique
  @Column({
    type: DataType.STRING,
  })
  label?: string;
}
