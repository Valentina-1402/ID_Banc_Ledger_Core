import { ModelRepository } from '../repository';
import EmployeeAppWebhookLogsModel from '../../models/employee-app-webhook-log.model';

export class EmployeeAppWebhookLogRepository extends ModelRepository<EmployeeAppWebhookLogsModel> {
  constructor() {
    super(
      EmployeeAppWebhookLogsModel.name,
      EmployeeAppWebhookLogsModel.tableName,
    );

    this.initFields(EmployeeAppWebhookLogsModel);
  }
}
