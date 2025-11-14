import { ModelRepository } from '../repository';
import SchoolablePayClassroomsModel from '../../models/schoolablepay-classrooms.model';

export class SchoolablePayClassroomsRepository extends ModelRepository<SchoolablePayClassroomsModel> {
  constructor() {
    super(
      SchoolablePayClassroomsModel.name,
      SchoolablePayClassroomsModel.tableName,
    );

    this.initFields(SchoolablePayClassroomsModel);
  }
}
