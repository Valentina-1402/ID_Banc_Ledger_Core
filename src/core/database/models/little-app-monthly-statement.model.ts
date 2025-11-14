import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { Column, DataType } from 'sequelize-typescript';

@LedgerTable({
  tableName: 'little_app_monthly_statements',
})
export default class LittleMonthlyStatementModel extends BaseModel {
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  familyId: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  parentId: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  statementMonth: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  children: object;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
  })
  emailSent: boolean;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
  })
  whatsAppSent: boolean;
}
