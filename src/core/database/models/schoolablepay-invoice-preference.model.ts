import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export enum SchoolInvoiceChargeEnum {
  THE_BUSINESS = 'business',
  THE_CUSTOMER = 'customer',
}

export enum SchoolInvoicePaymentReminderEnum {
  ONCE_A_WEEK = 'once a week',
  ONCE_IN_TWO_WEEKS = 'once in two weeks',
  ONCE_A_MONTH = 'once a month',
  MANUALLY = 'manually',
}

@LedgerTable({
  tableName: 'schoolable_pay_invoice_preference',
})
export default class SchoolablePayInvoicePreferenceModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  invoiceId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  schoolId: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: Object.values(SchoolInvoiceChargeEnum) }),
  })
  invoiceCharge: string;

  @AllowNull(true)
  @Column({
    type: DataType.ENUM({ values: Object.values(SchoolInvoicePaymentReminderEnum) }),
  })
  paymentReminder: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  notification: object;
}
