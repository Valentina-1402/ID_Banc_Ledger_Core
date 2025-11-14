import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'event_logs',
})
export default class EventLogModel extends BaseModel {
  @Column({ type: DataType.JSON })
  data: string;
}
