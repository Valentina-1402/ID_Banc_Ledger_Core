import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'ibs_organizations',
})
export default class IbsOrganizationModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  emailAddress: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  legalName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  tradingName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  companyName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  companyLogo?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  tin?: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  companyDoingBusinessAddress?: string;
}
