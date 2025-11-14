import { Column, DataType, AllowNull, ForeignKey } from 'sequelize-typescript';
import { BaseModel } from '../base-model/base.model';
import { LedgerTable } from '../base-model/custom-decorator';
import UserModel from './user.model';

@LedgerTable({
  tableName: 'api_keys',
})
export default class ApiKeyModel extends BaseModel {
  @ForeignKey(() => UserModel)
  @AllowNull(false)
  @Column({
    type: DataType.UUID,
  })
  ownerId: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  testSecretKey: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  testPublicKey: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  liveSecretKey: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING })
  livePublicKey: string;
}
