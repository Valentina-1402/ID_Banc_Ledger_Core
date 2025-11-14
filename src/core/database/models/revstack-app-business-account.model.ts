import { BaseModel } from '../base-model/base.model';
import { Column, DataType, ForeignKey } from 'sequelize-typescript';
import { LedgerTable } from '../base-model/custom-decorator';
import RevstackAppOrganizationModel from './revstack-app-organization.model';

@LedgerTable({
  tableName: 'revstack_business_bank_accounts',
})
export default class RevstackBusinessBankAccountModel extends BaseModel {
  @ForeignKey(() => RevstackAppOrganizationModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  accountName: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  accountNumber: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  bankName: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  bankCode: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
  })
  isDefault: boolean;
}
