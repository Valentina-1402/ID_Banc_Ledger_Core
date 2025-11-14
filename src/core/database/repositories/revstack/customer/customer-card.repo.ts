import CustomerCardModel from '../../../models/revstack-customer-card.model';
import { ModelRepository } from '../../repository';

export class RevstackCustomerCardRepository extends ModelRepository<CustomerCardModel> {
  constructor() {
    super(CustomerCardModel.name, CustomerCardModel.tableName);
    this.initFields(CustomerCardModel);
  }
}
