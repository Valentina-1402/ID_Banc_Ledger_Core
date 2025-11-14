import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({ tableName: 'revstack_customer_cards' })
export default class RevstackCustomerCardModel
  extends BaseModel
  implements RevstackCustomerCardModel
{
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  customerId?: string | null;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  cardId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  walletId?: string | null;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  userId?: string | null;
}
