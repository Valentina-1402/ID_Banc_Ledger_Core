import { Column, DataType, ForeignKey, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'pool_wallets',
})
export default class PoolWalletModel extends BaseModel {
  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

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
}
