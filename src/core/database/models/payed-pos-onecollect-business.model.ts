import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';
import RevstackAppOrganizationModel from './revstack-app-organization.model';
import OrganizationModel from './organization.model';
import RevstackAppUserModel from './revstack-app-user.model';

@LedgerTable({
  tableName: 'payed_onecollect_businesses',
})
export default class PayedOneCollectBusinessModel extends BaseModel {
  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @ForeignKey(() => RevstackAppOrganizationModel)
  @Column({
    type: DataType.UUID,
  })
  revstackOrganizationId: string;

  @AllowNull(true)
  @ForeignKey(() => OrganizationModel)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(true)
  @ForeignKey(() => UserModel)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(true)
  @ForeignKey(() => RevstackAppUserModel)
  @Column({
    type: DataType.UUID,
  })
  revstackUserId: string;
}
