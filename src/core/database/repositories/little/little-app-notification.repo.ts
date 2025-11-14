import { ModelRepository } from '../repository';
import LittleAppNotificationModel from '../../models/little-app-notification.model';

export class LittleAppNotificationRepository extends ModelRepository<LittleAppNotificationModel> {
  constructor() {
    super(LittleAppNotificationModel.name, LittleAppNotificationModel.tableName);
    this.initFields(LittleAppNotificationModel);
  }
}
