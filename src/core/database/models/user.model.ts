import {
  Column,
  DataType,
  AllowNull,
  Unique,
  Length,
  // Is,
  IsEmail,
  Default,
  DefaultScope,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import * as bcrypt from 'bcryptjs';
import { userType, USER_TYPE } from '../../types/enums';
import { LedgerTable } from '../base-model/custom-decorator';

// const NAME_REGEX = /^[a-z]+$/i;
@DefaultScope(() => ({
  attributes: {
    exclude: ['password'],
  },
}))
@LedgerTable({
  tableName: 'users',
})
export default class UserModel extends BaseModel {
  @Length({
    min: 2,
    max: 40,
  })
  // @Is('Name', (value) => {
  //   if (!NAME_REGEX.test(value)) {
  //     throw new Error(`"${value}" is not a name value.`);
  //   }
  // })
  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  firstName?: string;

  @Length({
    min: 2,
    max: 40,
  })
  // @Is('Name', (value) => {
  //   if (!NAME_REGEX.test(value)) {
  //     throw new Error(`"${value}" is not a name value.`);
  //   }
  // })
  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  middleName?: string;

  @Length({
    min: 2,
    max: 40,
  })
  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  lastName?: string;

  @Unique(true)
  @AllowNull(true)
  @IsEmail
  @Column
  emailAddress: string;

  @Unique
  @AllowNull(true)
  @Column({ type: DataType.STRING, unique: true })
  phoneNumber?: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  set password(value: string) {
    if (!value) return;
    const hash = bcrypt.hashSync(value, 10);
    this.setDataValue('password', hash);
  }

  @Column({ defaultValue: true })
  isActive: boolean;

  @Default(USER_TYPE.USER)
  @Column({
    type: DataType.ENUM({ values: userType }),
  })
  type: USER_TYPE;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  set pin(value: string) {
    const hash = bcrypt.hashSync(value, 10);
    this.setDataValue('pin', hash);
  }

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  userCode: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  qrCode: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM('male', 'female', 'others'),
  })
  sex?: 'male' | 'female' | 'others';

  @AllowNull(true)
  @Column({
    type: DataType.STRING
  })
  dob?: string;

  @AllowNull(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  idStatus: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  emailVerified: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  phoneVerified: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  twoFactorKey: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  nin?: string;
}
