import { Tables } from 'src/core/constants/tables';
import FamilyUserTypeModel from '../../models/family-user-types.model';
import { ModelRepository } from '../repository';

export class FamilyUserTypesRepository extends ModelRepository<FamilyUserTypeModel> {
  constructor() {
    super(
      FamilyUserTypeModel.name,
      FamilyUserTypeModel.tableName ?? Tables.FAMILY_USER_TYPES,
    );
    this.initFields(FamilyUserTypeModel);
  }
}
