import { ModelRepository } from '../repository';
import RevstackAppUserModel from '../../models/revstack-app-user.model';

export class RevstackAppUserRepository extends ModelRepository<RevstackAppUserModel> {
  constructor() {
    super(RevstackAppUserModel.name, RevstackAppUserModel.tableName);
    this.initFields(RevstackAppUserModel);
  }
}
