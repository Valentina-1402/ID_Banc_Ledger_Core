import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import {
  ACCOUNT_TYPE,
  BUSINESS_TYPE,
  ID_TYPE,
  TIER,
  UPGRADE_REQUEST_STATUS,
} from 'src/core/types/enums/kyc.service.enums';
import DocumentsVerificationModel from './documents-verifications.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { BaseModel } from '../base-model/base.model';

@LedgerTable({
  tableName: 'customer_upgrades',
})
export default class CustomerUpgradeModel extends BaseModel {
  @Column({ unique: true, type: DataType.STRING })
  customerReference: string;

  @Column
  walletAccountNumber: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(TIER) }),
  })
  tier!: TIER;

  @Column({
    type: DataType.ENUM({ values: Object.values(ACCOUNT_TYPE) }),
  })
  accountType!: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(ID_TYPE) }),
  })
  idType: string;

  @Column
  idNumber: string;

  @Column
  idUrl: string;

  @Column({
    type: DataType.DATE,
  })
  dob: Date;

  @Column
  phone: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(UPGRADE_REQUEST_STATUS) }),
    defaultValue: UPGRADE_REQUEST_STATUS.PENDING,
  })
  status: string;

  @Column
  bvn: string;

  @Column
  preparedMeterNumber: string;

  @Column
  utilityBillUrl: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(BUSINESS_TYPE) }),
  })
  businessType: string;

  @Column
  cacRnNumber: string;

  @Column
  cacCertificateUrl: string;

  @Column
  mematUrl: string;

  @Column
  formC02Url: string;

  @Column
  formC07Url: string;

  @Column
  businessNameCertificateUrl: string;

  @HasMany(() => DocumentsVerificationModel, {
    sourceKey: 'customerReference',
    keyType: DataType.STRING,
  })
  documentsVerifications: DocumentsVerificationModel[];
}
