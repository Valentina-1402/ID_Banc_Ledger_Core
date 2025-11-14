import { AllowNull, Column, DataType, Default } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { Tables } from 'src/core/constants/tables';

@LedgerTable({
  tableName: Tables.FAMILY_USER_TYPES,
})
export default class FamilyUserTypeModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  typeName: string;

  @AllowNull(false)
  @Default(1)
  @Column({
    type: DataType.NUMBER,
  })
  startAge: number;

  @AllowNull(false)
  @Default(5)
  @Column({
    type: DataType.NUMBER,
  })
  endAge: number;

  @AllowNull(false)
  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isActive: boolean;
}
