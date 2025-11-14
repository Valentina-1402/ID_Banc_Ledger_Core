import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'employee_app_webhook_logs',
})
export default class EmployeeAppWebhookLogsModel extends BaseModel {
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  appId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSON,
  })
  data: object;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  webhookSent: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  webhookUrl: string;
}
