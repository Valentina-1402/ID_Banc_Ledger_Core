import { ModelRepository } from '../repository';
import CustomerAppCustomerModel from '../../models/customer-app-customer.model';

export class CustomerAppCustomerRepository extends ModelRepository<CustomerAppCustomerModel> {
  constructor() {
    super(CustomerAppCustomerModel.name, CustomerAppCustomerModel.tableName);
  }
}
