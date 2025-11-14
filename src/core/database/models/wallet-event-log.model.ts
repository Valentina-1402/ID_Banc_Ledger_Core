import { Column, DataType, Default, AllowNull } from 'sequelize-typescript';
import { WalletEventLogSnapshot } from 'src/core/types/models/wallet.representation';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'wallet_event_logs',
})
export default class WalletEventLogModel extends BaseModel {
  @Column
  eventName: string;

  @Column
  type: string;

  @AllowNull(false)
  @Column(DataType.JSON)
  payload: WalletEventLogSnapshot;

  @Default(false)
  @Column
  isTreated: boolean;
}
