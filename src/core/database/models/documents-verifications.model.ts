import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';

import CustomerUpgradeModel from './customer-upgrade.model';
import {
  DOCUMENT_VERIFICATION_STATUS,
  DOCUMENT_VERIFICATION_TYPE,
} from 'src/core/types/enums/kyc.service.enums';
import { LedgerTable } from '../base-model/custom-decorator';
import { BaseModel } from '../base-model/base.model';

@LedgerTable({
  tableName: 'documents_verifications',
})
export default class DocumentsVerificationModel extends BaseModel {
  @ForeignKey(() => CustomerUpgradeModel)
  @Column({ type: DataType.STRING })
  customerReference: string;

  @Column({
    type: DataType.ENUM({ values: Object.values(DOCUMENT_VERIFICATION_TYPE) }),
  })
  documentType: string;

  @Column
  documentNumber: string;

  @Column({
    type: DataType.ENUM({
      values: Object.values(DOCUMENT_VERIFICATION_STATUS),
    }),
  })
  status: string;

  @Column({ type: DataType.JSON })
  externalServiceResponse: string;

  @BelongsTo(() => CustomerUpgradeModel, {
    targetKey: 'customerReference',
    foreignKey: 'customerReference',
  })
  customerUpgrade: CustomerUpgradeModel;
}
