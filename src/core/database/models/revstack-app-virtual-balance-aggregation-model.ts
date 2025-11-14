import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackAppUserModel from './revstack-app-user.model';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'revstack_app_virtual_balance_aggregation',
})
export default class RevstackAppVirtualBalancAggregationModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  amount: number;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @ForeignKey(() => RevstackAppUserModel)
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  ownerId: string;
}
