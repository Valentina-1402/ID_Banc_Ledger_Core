import { ModelRepository } from './repository';
import KycCustomerWalletProfileModel from '../models/kyc-customer-profile.model';

export class KycCustomerWalletProfileRepository extends ModelRepository<KycCustomerWalletProfileModel> {
  constructor() {
    super(KycCustomerWalletProfileModel.name, KycCustomerWalletProfileModel.tableName);
    this.initFields(KycCustomerWalletProfileModel);
  }
}
