import { AllowNull, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import SchoolablePaySchoolModel from './schoolablepay-schools.model';
import { SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE } from 'src/core/types/enums/schoolablepay.app.enum';

@LedgerTable({
  tableName: 'schoolable_pay_staffs',
})
export default class SchoolablePayStaffModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  surName: string;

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
  dob: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  nin: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  address: string;

  // @AllowNull(false)
  // @Column({
  //   type: DataType.ENUM({
  //     values: Object.values(SchoolablePayStaffRoles),
  //   }),
  // })
  // role: SchoolablePayStaffRoles;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  role: string;

  @ForeignKey(() => SchoolablePaySchoolModel)
  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  schoolableEmployeeId: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({
      values: Object.values(SCHOOLABLE_PAY_FUNDS_TRANSFER_ROLE),
    }),
  })
  fundsTransferRole?: string;
}
