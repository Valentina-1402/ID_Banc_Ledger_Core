import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import RevstackCustomerModel from './revstack-app-customer.model';
import RevstackAppGroupModel from './group.model';
import { LedgerTable } from '../base-model/custom-decorator';

export interface CUSTOMER_GROUP_MEMBER {
  id: string;
  groupId: string;
  customerId: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: Date;
  group: RevstackAppGroupModel;
  customer: RevstackCustomerModel;
}

@LedgerTable({
  tableName: 'revstack_customer_groups',
})
export default class RevstackCustomerGroupModel
  extends BaseModel
  implements CUSTOMER_GROUP_MEMBER
{
  @ForeignKey(() => RevstackAppGroupModel)
  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  groupId: string;

  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  organizationId: string;

  @ForeignKey(() => RevstackCustomerModel)
  @Column({
    allowNull: false,
    type: DataType.UUID,
  })
  customerId: string;

  @BelongsTo(() => RevstackAppGroupModel)
  group: RevstackAppGroupModel;

  @BelongsTo(() => RevstackCustomerModel)
  customer: RevstackCustomerModel;
}
