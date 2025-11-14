import { ModelRepository } from '../repository';
import SchoolablePaySemestersModel from '../../models/schoolablepay-semesters.model';

export class SchoolablePaySemestersRepository extends ModelRepository<SchoolablePaySemestersModel> {
  constructor() {
    super(
      SchoolablePaySemestersModel.name,
      SchoolablePaySemestersModel.tableName,
    );
    this.initFields(SchoolablePaySemestersModel);
  }
}
