import SchoolablePayProductsModel from '../../models/schoolablepay-products.model';
import { ModelRepository } from '../repository';

export class SchoolablePayProductsRepository extends ModelRepository<SchoolablePayProductsModel> {
  constructor() {
    super(
      SchoolablePayProductsModel.name,
      SchoolablePayProductsModel.tableName,
    );
    this.initFields(SchoolablePayProductsModel);
  }
}
