import SchoolablePayEnrolledCoursesModel from '../../models/schoolablepay-enrolled-courses.model';
import { ModelRepository } from '../repository';

export class SchoolablePayEnrolledCourseRepository extends ModelRepository<SchoolablePayEnrolledCoursesModel> {
  constructor() {
    super(
      SchoolablePayEnrolledCoursesModel.name,
      SchoolablePayEnrolledCoursesModel.tableName,
    );

    this.initFields(SchoolablePayEnrolledCoursesModel);
  }
}
