import GroupModel from '../models/group.model';
import { ModelRepository } from './repository';

export class GroupRepository extends ModelRepository<GroupModel> {
  constructor() {
    super(GroupModel.name, GroupModel.tableName);
    this.initFields(GroupModel);
  }
}
