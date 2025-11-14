import { ModelRepository } from './repository';
import OrganizationMemberModel from '../models/organization-member.model';

export class OrganizationMemberRepository extends ModelRepository<OrganizationMemberModel> {
  constructor() {
    super(OrganizationMemberModel.name, OrganizationMemberModel.tableName);
    this.initFields(OrganizationMemberModel);
  }
}
