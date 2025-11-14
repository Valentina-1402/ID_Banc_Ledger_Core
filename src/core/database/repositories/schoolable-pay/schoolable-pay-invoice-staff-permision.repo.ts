import { ModelRepository } from '../repository';
import SchoolablePayInvoiceStaffPermissionModel from '../../models/schoolablepay-invoice-staff-permission.model';

export class SchoolablePayInvoiceStaffPermissionRepository extends ModelRepository<SchoolablePayInvoiceStaffPermissionModel> {
  constructor() {
    super(
      SchoolablePayInvoiceStaffPermissionModel.name,
      SchoolablePayInvoiceStaffPermissionModel.tableName,
    );
    this.initFields(SchoolablePayInvoiceStaffPermissionModel);
  }
}
