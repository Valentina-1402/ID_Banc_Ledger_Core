import { ModelRepository } from '../repository';
import RevstackAppOrganizationModel from '../../models/revstack-app-organization.model';

export class RevstackAppOrganizationRepository extends ModelRepository<RevstackAppOrganizationModel> {
  constructor() {
    super(
      RevstackAppOrganizationModel.name,
      RevstackAppOrganizationModel.tableName,
    );
    this.initFields(RevstackAppOrganizationModel);
  }
}
