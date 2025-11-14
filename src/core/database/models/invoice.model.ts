import { AllowNull, Column, DataType, HasMany } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import InvoiceItemsModel from './invoice-items.model';

@LedgerTable({
  tableName: 'invoices',
})
export default class InvoiceModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.BIGINT,
  })
  invoiceDate: number;

  @AllowNull(false)
  @Column({
    type: DataType.BIGINT,
  })
  invoiceDueDate: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  invoiceSubject: string;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  invoiceLink: string;

  @AllowNull(false)
  @Column({
    type: DataType.TEXT,
  })
  invoiceNumber: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  status: string;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  appId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  invoiceTerm: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  overallTax: object;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  overallDiscount: object;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  invoiceType: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isIssued: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.UUID,
  })
  issueToId: string;

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  issueToInfo: object;

  @AllowNull(true)
  @Column({
    type: DataType.STRING,
  })
  profileName: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  neverExpires: boolean;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  recurringStartsOnDate: number;

  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  recurringEndOnDate: number;

  @AllowNull(true)
  @Column({
    type: DataType.INTEGER,
  })
  repeatEvery: number;

  @AllowNull(true)
  @Column({
    type: DataType.TEXT,
  })
  repeatPeriod: string;

  @HasMany(() => InvoiceItemsModel)
  invoiceItems: InvoiceItemsModel[];

  @AllowNull(true)
  @Column({
    type: DataType.JSONB,
  })
  invoiceSnapshot: object;
}
