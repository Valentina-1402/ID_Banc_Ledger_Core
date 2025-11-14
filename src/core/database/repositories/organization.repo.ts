import { ModelRepository } from './repository';
import OrganizationModel from '../models/organization.model';

export class OrganizationRepository extends ModelRepository<OrganizationModel> {
  constructor() {
    super(OrganizationModel.name, OrganizationModel.tableName);
    this.initFields(OrganizationModel);
  }
}
