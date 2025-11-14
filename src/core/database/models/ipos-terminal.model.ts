import { AllowNull, Column, DataType, Unique } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { IPOS_SETTLEMENT_FREQUENCY } from 'src/core/types/enums/pos.enums';

@LedgerTable({
  tableName: 'ipos_terminals',
})
export default class IposTerminalModel extends BaseModel {
  @AllowNull(true)
  @Column({ type: DataType.STRING })
  accountNumber?: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  nubanAccountNumber?: string;

  @AllowNull(true)
  @Column({ type: DataType.JSONB })
  externalSettlementAccount?: any;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  name?: string;

  @AllowNull(false)
  @Unique
  @Column({ type: DataType.STRING })
  terminalId: string;

  @AllowNull(true)
  @Column({ type: DataType.STRING })
  chargeProfileId?: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(IPOS_SETTLEMENT_FREQUENCY) }),
  })
  settlementFrequency: IPOS_SETTLEMENT_FREQUENCY;
}
