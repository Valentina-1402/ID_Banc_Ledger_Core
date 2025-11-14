import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import OrganizationModel from './organization.model';
import RevstackAppUserModel from './revstack-app-user.model';

@LedgerTable({
  tableName: 'revstack_organizations',
})
export default class RevstackAppOrganizationModel extends BaseModel {
  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @ForeignKey(() => RevstackAppUserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  revstackUserId: string;

  @ForeignKey(() => RevstackAppOrganizationModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  parentOrganization: string;

  @AllowNull(true)
  @Column({
    type: DataType.ARRAY(DataType.JSONB),
  })
  branches: RevstackOrganizationBranch[];

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  documents: RevstackOrganizationDocuments;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  principalShareholder: RevstackOrganizationRepresentative;

  @AllowNull(true)
  @Column({
    type: DataType.ARRAY(DataType.JSONB),
  })
  directors: RevstackOrganizationRepresentative[];

  @BelongsTo(() => OrganizationModel)
  organization: OrganizationModel;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  apiKey: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  webHookUrl: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  webHookSecretKey: string;
}

export interface RevstackOrganizationBranch {
  name: string;
  address: string;
  state: string;
  phoneNumber: string;
}
export interface RevstackOrganizationDocuments {
  CAC: string;
  memart: string;
  formCO2: string;
  formCO7: string;
}

export interface RevstackOrganizationRepresentative {
  firstName: string;
  lastName: string;
  bvn?: string;
  nin?: string;
  utilityBill?: string;
  idDocuments?: string;
  idType?: string;
}
