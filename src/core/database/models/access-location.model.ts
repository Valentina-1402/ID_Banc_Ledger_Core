import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { LedgerTable } from '../base-model/custom-decorator';
import { BaseModel } from '../base-model/base.model';
import OrganizationModel from './organization.model';

@LedgerTable({
  tableName: 'access_locations',
})
export default class AccessLocationModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  name: string;

  @ForeignKey(() => OrganizationModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  businessId: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  businessName: string;
}
