import { Column, DataType } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

export interface VENDOR {
  id: string;
  name: string;
  email: string;
  phone: string;
  organizationId: string;
  address: string;
  createdAt: string;
  updatedAt?: string;
  bankName: string;
  bankAccount: string;
  deletedAt?: Date;
}

@LedgerTable({ tableName: 'revstack_vendors' })
export default class RevstackVendorModel extends BaseModel implements VENDOR {
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  organizationId: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  email: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  phone: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  address: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  bankName: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  bankAccount: string;

  @Column({
    type: DataType.ENUM('individual', 'business'),
    allowNull: false,
    defaultValue: 'business',
  })
  type: 'individual' | 'business';
}
