import { Column, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'webhooks',
})
export default class WebhookModel extends BaseModel {
  @Column
  webhookName: string;

  @AllowNull(true)
  @Column
  appId?: string;

  @AllowNull(true)
  @Column
  svixUuid?: string;

  @AllowNull(true)
  @Column
  svixAppId?: string;

  @AllowNull(true)
  @Column
  organizationId?: string;

  @AllowNull(true)
  @Column
  callbackUrl: string;

  @AllowNull(true)
  @Column
  secretKey?: string;
}
