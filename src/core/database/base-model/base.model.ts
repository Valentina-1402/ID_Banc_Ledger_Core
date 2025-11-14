import {
  Column,
  Model,
  DataType,
  Unique,
  AllowNull,
  Default,
  PrimaryKey,
  BeforeUpdate,
  BeforeCreate,
  BeforeValidate,
  DeletedAt,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';

export class BaseModel extends Model {
  @AllowNull(false)
  @Unique
  @PrimaryKey
  @Column({
    type: DataType.UUID,
  })
  id!: string;

  @Default(new Date().getTime().toString())
  @Column({
    type: DataType.BIGINT,
  })
  createdAt!: string;

  @Default(new Date().getTime().toString())
  @AllowNull(true)
  @Column({
    type: DataType.BIGINT,
  })
  updatedAt?: string;

  @AllowNull(true)
  @DeletedAt
  @Column
  deletedAt?: Date;

  @BeforeValidate
  @BeforeUpdate
  static setUpdatedAt(instance: BaseModel) {
    instance.dataValues.updatedAt = new Date().getTime().toString();
  }

  @BeforeCreate
  static setCreatedAt(instance: BaseModel) {
    instance.dataValues.createdAt = new Date().getTime().toString();
  }

  @BeforeCreate
  @BeforeValidate
  static setId(instance: BaseModel) {
    if (!instance.dataValues.id || instance.dataValues.id === null)
      instance.dataValues.id = uuidv4();
  }
}
