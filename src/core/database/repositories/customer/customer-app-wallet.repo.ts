import CustomerAppWalletModel from '../../models/customer-app-wallet.model';
import { ModelRepository } from '../repository';

export class CustomerAppWalletRepository extends ModelRepository<CustomerAppWalletModel> {
  constructor() {
    super(CustomerAppWalletModel.name, CustomerAppWalletModel.tableName);
  }
}
