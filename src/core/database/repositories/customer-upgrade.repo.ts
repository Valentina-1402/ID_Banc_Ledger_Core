import { ModelRepository } from './repository';
import CustomerUpgradeModel from '../models/customer-upgrade.model';

export class CustomerUpgradeRepository extends ModelRepository<CustomerUpgradeModel> {
  constructor() {
    super(CustomerUpgradeModel.name, CustomerUpgradeModel.tableName);
    this.initFields(CustomerUpgradeModel);
  }
}
