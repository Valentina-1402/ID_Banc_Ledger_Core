import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'pos_payment_processors',
})
export default class PosPaymentProcessorModel extends BaseModel {
  @Column({ type: DataType.STRING })
  name: string;
}
