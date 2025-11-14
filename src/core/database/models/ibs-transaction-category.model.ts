import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';

@LedgerTable({
  tableName: 'ibs_transaction_categories',
})
export default class IbsTransactionCategoryModel extends BaseModel {

  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  transactionId: string;

  @AllowNull(false)
  @Column({
    type: DataType.UUID
  })
  categoryId: string;
}
