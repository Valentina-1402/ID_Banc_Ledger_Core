import { BelongsTo, Column, DataType, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import InvoiceModel from './invoice.model';
import { LedgerTable } from '../base-model/custom-decorator';
import WalletTransactionModel from './wallet-transaction.model';

@LedgerTable({
  tableName: 'revstack_invoice_transactions',
})
export default class RevstackAppInvoiceTransactionsModel extends BaseModel {
  @ForeignKey(() => WalletTransactionModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  transactionId: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  date: Date;

  @ForeignKey(() => InvoiceModel)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  invoiceId: string;

  @BelongsTo(() => WalletTransactionModel)
  transaction: WalletTransactionModel;

  @BelongsTo(() => InvoiceModel)
  invoice: InvoiceModel;
}
