import { AllowNull, Column, DataType, Default } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'payroll_profiles',
})
export default class PayrollProfileModel extends BaseModel {
  @AllowNull(false)
  @Default('Profile')
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  description?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  appId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  apiKey?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  chargeProfileId?: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationTaxWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationPensionWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  organizationHealthInsuranceWalletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Default(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabled: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledPension: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledNhis: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledNhf: boolean;

  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
  })
  enabledTax: boolean;
}
