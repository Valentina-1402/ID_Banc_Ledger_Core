import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { Tables } from 'src/core/constants/tables';

@LedgerTable({
  tableName: Tables.FAMILY,
})
export default class FamilyModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  familyName: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  familyDescription: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  createdBy: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  uniqueId: string;
}
