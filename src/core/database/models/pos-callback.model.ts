import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'pos_terminal_callbacks',
})
export default class PosTerminalCallbackModel extends BaseModel {
  @Column({ type: DataType.STRING })
  paymentProcessorName: string;

  @Column({ type: DataType.JSON })
  payload: string;
}
