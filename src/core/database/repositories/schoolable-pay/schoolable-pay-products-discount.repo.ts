import SchoolablePayProductDiscountModel from '../../models/schoolablepay-products-discount.model';
import { ModelRepository } from '../repository';

export class SchoolablePayProductDiscountRepository extends ModelRepository<SchoolablePayProductDiscountModel> {
  constructor() {
    super(
      SchoolablePayProductDiscountModel.name,
      SchoolablePayProductDiscountModel.tableName,
    );
    this.initFields(SchoolablePayProductDiscountModel);
  }
}
