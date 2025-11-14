import { ModelRepository } from './repository';
import EventLogModel from '../models/event-logs';

export class EventLogRepository extends ModelRepository<EventLogModel> {
  constructor() {
    super(EventLogModel.name, EventLogModel.tableName);
    this.initFields(EventLogModel);
  }
}
