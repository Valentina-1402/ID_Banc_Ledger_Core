import InvoiceTaxDiscountModel from '../../models/invoice-tax-discount.model';
import { ModelRepository } from '../repository';

export class InvoiceTaxDiscountRepository extends ModelRepository<InvoiceTaxDiscountModel> {
  constructor() {
    super(InvoiceTaxDiscountModel.name, InvoiceTaxDiscountModel.tableName);
    this.initFields(InvoiceTaxDiscountModel);
  }
}
