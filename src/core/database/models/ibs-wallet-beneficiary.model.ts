import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import {
  IBS_BENEFICIARY_ACCOUNT_STATUS,
  IBS_BENEFICIARY_ACCOUNT_TYPE
} from 'src/core/types/enums/index';


@LedgerTable({
  tableName: 'ibs_wallet_beneficiaries',
})
export default class IbsWalletBeneficiaryModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ibsOrganizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  accountName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankCode: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bankName: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_BENEFICIARY_ACCOUNT_TYPE) }),
  })
  ibsAccountType: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(IBS_BENEFICIARY_ACCOUNT_STATUS) }),
  })
  status: string;
}
