import CustomerWalletModel from '../../../models/revstack-app-customer-wallet.model';
import { ModelRepository } from '../../repository';

export class RevstackCustomerWalletRepository extends ModelRepository<CustomerWalletModel> {
  constructor() {
    super(CustomerWalletModel.name, CustomerWalletModel.tableName);
    this.initFields(CustomerWalletModel);
  }

  // async getWalletBalance(customerId: string): Promise<number> {
  //   const wallet = await this.findOne({ customerId });
  //   return wallet?.balance || 0;
  // }
}
