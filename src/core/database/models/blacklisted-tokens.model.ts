import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'blacklisted_tokens',
})
export default class BlacklistedTokenModel extends BaseModel {
  @AllowNull(false)
  @Column
  token: string;

  @AllowNull(true)
  @Column
  type: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  expiredAt!: Date;
}
