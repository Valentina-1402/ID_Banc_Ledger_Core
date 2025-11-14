import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { BeneficiaryAccountDetails } from 'src/apps/schoolablepay/dto/schoolablepay.wallet.dto';

@LedgerTable({
  tableName: 'schoolable_pay_payment_beneficiaries',
})
export default class SchoolablePayPaymentBeneficiaryModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  beneficiaryAlias: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  accountDetails: BeneficiaryAccountDetails;
}
