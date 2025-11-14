import { Column, DataType, AllowNull } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { CUSTOMER_TYPE, TIER_LEVELS } from 'src/domain/kyc-service/common/enums';
import { UPGRADE_REQUEST_STATUS } from 'src/core/types/enums/kyc.service.enums';

@LedgerTable({
  tableName: 'kyc_customer_wallet_profile',
})
export default class KycCustomerWalletProfileModel extends BaseModel {

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  userId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(CUSTOMER_TYPE) }),
  })
  customerType: CUSTOMER_TYPE;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  customerReference: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  firstName: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  lastName: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(TIER_LEVELS) }),
  })
  profileLevel: TIER_LEVELS;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM({ values: Object.values(UPGRADE_REQUEST_STATUS) }),
  })
  status: UPGRADE_REQUEST_STATUS;

  @AllowNull(true)
  @Column({
    type: DataType.DATE,
  })
  dateCompleted: Date;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  verificationId: string;
}
