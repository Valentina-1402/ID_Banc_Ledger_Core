import { ModelRepository } from '../repository';
import SchoolablePayInvoiceEditRequestModel from '../../models/schoolablepay-invoice-edit-requests.model';

export class SchoolablePayInvoiceEditRequestRepository extends ModelRepository<SchoolablePayInvoiceEditRequestModel> {
  constructor() {
    super(
      SchoolablePayInvoiceEditRequestModel.name,
      SchoolablePayInvoiceEditRequestModel.tableName,
    );
    this.initFields(SchoolablePayInvoiceEditRequestModel);
  }
}
