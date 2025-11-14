import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackCustomerModel from './revstack-app-customer.model';
import CardsModel from './cards.model';

@LedgerTable({
  tableName: 'customer_app_customers',
})
export default class CustomerAppCustomerModel extends BaseModel {
  @AllowNull(false)
  @ForeignKey(() => RevstackCustomerModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  customerId: string;

  @AllowNull(true)
  @ForeignKey(() => CardsModel)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  cardId: string;
}
