import { ModelRepository } from '../repository';
import SchoolablePayInvoicePreferenceModel from '../../models/schoolablepay-invoice-preference.model';

export class SchoolablePayInvoicePreferenceRepository extends ModelRepository<SchoolablePayInvoicePreferenceModel> {
  constructor() {
    super(
      SchoolablePayInvoicePreferenceModel.name,
      SchoolablePayInvoicePreferenceModel.tableName,
    );
    this.initFields(SchoolablePayInvoicePreferenceModel);
  }
}
