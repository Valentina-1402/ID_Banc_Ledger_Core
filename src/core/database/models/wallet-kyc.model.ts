import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { WALLET_KYC_REQUEST_STATUS, WALLET_KYC_TIER_LEVELS, WALLET_KYC_TYPE } from 'src/core/types/enums/kyc.service.enums';
import { BusinessInfo, KycDriverLicense, KycInternationalPassport, KycVoterCard, physicalAddress } from 'src/core/types/models/wallet.representation';

@LedgerTable({
  tableName: 'wallet_kyc',
})
export default class WalletKycModel extends BaseModel {

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId?: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId?: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(WALLET_KYC_TYPE) }),
  })
  type: WALLET_KYC_TYPE;

//   @AllowNull(false)
//   @Column({
//     type: DataType.UUID,
//   })
//   walletId: string;

//   @AllowNull(true)
//   @Column({
//     type: DataType.STRING,
//   })
//   customerReference: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  firstName?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  lastName?: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(WALLET_KYC_TIER_LEVELS) }),
  })
  kycLevel: WALLET_KYC_TIER_LEVELS;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  bvn?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  nin?: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  dob?: string;

  @AllowNull(true)
  @Column(DataType.JSONB)
  driverLicense?: KycDriverLicense;

  @AllowNull(true)
  @Column(DataType.JSONB)
  voterCard?: KycVoterCard;

  @AllowNull(true)
  @Column(DataType.JSONB)
  internationalPassport?: KycInternationalPassport;

  @AllowNull(true)
  @Column(DataType.JSONB)
  address?: physicalAddress;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(WALLET_KYC_REQUEST_STATUS) }),
  })
  status: WALLET_KYC_REQUEST_STATUS;

  @AllowNull(true)
  @Column(DataType.JSONB)
  businessInfo?: BusinessInfo;
}
