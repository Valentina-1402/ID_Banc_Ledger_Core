import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'ibs_audits',
})
export default class IbsAuditModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsUserId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  action: string;
}
