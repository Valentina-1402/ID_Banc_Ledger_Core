import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export type WalletSnapshotType = {
  accountNumber: string;
  nubanAccountNumber: string;
};

@LedgerTable({
  tableName: 'schoolable_pay_students',
})
export default class SchoolablePayStudentModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  surname: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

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
    type: DataType.JSONB,
  })
  walletSnapshot: WalletSnapshotType;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  firstName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  middleName: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  gender: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  nin: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bvn: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  email: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  phoneNumber: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  address: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  genoType: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bloodGroup: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  dob: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  schoolRegNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolableRegNumber: string;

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

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
