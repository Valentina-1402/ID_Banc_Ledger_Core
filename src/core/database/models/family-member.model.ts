import {
  AllowNull,
  Column,
  DataType,
  Default,
  ForeignKey,
} from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import FamilyModel from './family.model';
import FamilyUserTypeModel from './family-user-types.model';
import { Tables } from 'src/core/constants/tables';

@LedgerTable({
  tableName: Tables.FAMILY_MEMBER,
})
export default class FamilyMemberModel extends BaseModel {
  // This is the relationship with the family table
  // Every family member must be associated to a family.
  @ForeignKey(() => FamilyModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  familyId: string;

  // family member first name
  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  firstName: string;

  // family member last name
  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  lastName: string;

  @AllowNull(false)
  @Column({
    type: DataType.JSONB,
  })
  familyUserType: object;

  // family member age
  @AllowNull(false)
  @Default(1)
  @Column({
    type: DataType.INTEGER,
  })
  age: number;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  legacyFamilyRole: string;

  // family member user type relationship
  @ForeignKey(() => FamilyUserTypeModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  familyUserTypeId: string;
}
