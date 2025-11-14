import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType } from 'sequelize-typescript';

@LedgerTable({
  tableName: 'app_card_schemes',
})
export default class AppCardSchemeModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  scheme: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  description: string;
}
