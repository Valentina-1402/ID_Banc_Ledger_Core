import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'form_progress',
})
export default class FormProgressModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  userId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  organizationId: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  formName: string;

  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    defaultValue: 0,
  })
  progress: number;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  data: JSON;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
  })
  media: JSON;
}
