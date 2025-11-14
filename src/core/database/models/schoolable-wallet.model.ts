import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'schoolable_wallets',
})
export default class SchoolableWalletModel extends BaseModel {
  @AllowNull(true)
  @Column
  type?: string;

  @Column({ type: DataType.STRING })
  accountNumber: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  virtualAccountNumber?: string;
}
