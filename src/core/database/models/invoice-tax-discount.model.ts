import { AllowNull, Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export enum InvoiceTaxDiscountTypes {
  DISCOUNT = 'discount',
  TAX = 'tax',
}

export enum InvoiceTaxDiscountValueTypes {
  FLAT = 'flat',
  PERCENTAGE = 'percentage',
}

@LedgerTable({
  tableName: 'invoice_tax_discount',
})
export default class InvoiceTaxDiscountModel extends BaseModel {
  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  type: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  organizationId: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  name: string;

  @AllowNull(false)
  @Column({
    type: DataType.FLOAT,
  })
  value: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING,
  })
  valueType: string;

  @AllowNull(true)
  @Column({
    type: DataType.BOOLEAN,
  })
  isDeleted: boolean;
}
