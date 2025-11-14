import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { WalletSnapshotType } from './schoolablepay-students.model';

@LedgerTable({
  tableName: 'schoolable_pay_families',
})
export default class SchoolablePayFamiliesModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  walletSnapshot: WalletSnapshotType;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isArchieved: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isGraduated: boolean;
}
