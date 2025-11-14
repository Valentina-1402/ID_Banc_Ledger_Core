/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS } from 'src/core/types/enums/schoolablepay.app.enum';

@LedgerTable({
  tableName: 'schoolable_pay_withdrawals',
})
export default class SchoolablePayWithdrawalModel extends BaseModel {
  @Column({
    type: DataType.FLOAT,
    allowNull: false,
  })
  amount: number;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  walletId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  walletTxId?: string;

  @Column({
    type: DataType.ENUM({
      values: Object.values(SCHOOLABLE_PAY_WITHDRAWAL_APPROVER_STATUS),
    }),
  })
  approvalStatus: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  attachmentUrl?: string;

  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  initiator: string;

  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  approver?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  memo?: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  metaData?: any;
}
