import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackAppOrganizationModel from './revstack-app-organization.model';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'payed_onecollect_terminals',
})
export default class PayedOneCollectTerminalModel extends BaseModel {
  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  terminalId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  serialNumber: string;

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
}
