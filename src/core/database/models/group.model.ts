import { Column, DataType, HasMany } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackCustomerGroupModel from './revstack-customer-group.model';

export interface GROUP {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: Date;
}

@LedgerTable({
  tableName: 'revstack_groups',
})
export default class RevstackAppGroupModel extends BaseModel implements GROUP {
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  locationId: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @HasMany(() => RevstackCustomerGroupModel)
  customerGroups: RevstackCustomerGroupModel[];
}
