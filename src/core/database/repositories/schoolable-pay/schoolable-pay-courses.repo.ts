import SchoolablePayCourseModel from '../../models/schoolablepay-courses.model';
import { ModelRepository } from '../repository';

export class SchoolablePayCourseRepository extends ModelRepository<SchoolablePayCourseModel> {
  constructor() {
    super(SchoolablePayCourseModel.name, SchoolablePayCourseModel.tableName);
    this.initFields(SchoolablePayCourseModel);
  }
}
