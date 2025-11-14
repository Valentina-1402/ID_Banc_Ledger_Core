/* eslint-disable @typescript-eslint/ban-types */
import { Injectable, Logger } from '@nestjs/common';
import {
  Attributes,
  BuildOptions,
  BulkCreateOptions,
  CountOptions,
  CreateOptions,
  CreationAttributes,
  DestroyOptions,
  FindAndCountOptions,
  FindOptions,
  Identifier,
  Model,
  ModelStatic,
  Sequelize,
  UpdateOptions,
} from 'sequelize';
import { sequelizeFactory } from '../util';
import { Fn, Col, Literal } from 'sequelize/types/utils';
import { fetchData } from 'src/core/utils/paginator/query-paginator-join';
import { PaginationInput, PaginatedResponse } from 'src/core/types/types';
import { REPOSITORY_TABLE_FIELDS } from 'src/core/constants';

@Injectable()
export abstract class ModelRepository<M extends Model> {
  logger: Logger = new Logger('Model Repository');
  sequelizeInstance: Sequelize;
  modelName: string;
  tableName: string;

  constructor(modelName: string, tableName: string) {
    this.sequelizeInstance = sequelizeFactory();
    this.modelName = modelName;
    this.tableName = tableName;
  }

  async fetchPaginatedData(params: {
    pagination?: PaginationInput;
  }): Promise<PaginatedResponse<M>> {
    return fetchData({
      tableName: this.tableName,
      pagination: params.pagination,
    });
  }

  async findAll(options?: FindOptions<Attributes<M>>): Promise<M[]> {
    const result = await this.sequelize()
      .model(this.modelName)
      .findAll(options);
    return <M[]>result;
  }

  async findOne(options?: FindOptions<Attributes<M>>): Promise<M | null> {
    const result = await this.sequelize()
      .model(this.modelName)
      .findOne(options);
    return <M | null>result;
  }

  async findAndCountAll(
    options?: Omit<FindAndCountOptions<Attributes<M>>, 'group'>,
  ): Promise<{ rows: M[]; count: number }> {
    const result = await this.sequelize()
      .model(this.modelName)
      .findAndCountAll(options);
    return {
      rows: <M[]>result.rows,
      count: result.count,
    };
  }

  async findByPk(
    identifier?: Identifier,
    options?: Omit<FindOptions<Attributes<M>>, 'where'>,
  ): Promise<M | null> {
    const result = await this.sequelize()
      .model(this.modelName)
      .findByPk(identifier, options);
    return <M | null>result;
  }

  build(record?: CreationAttributes<M>, options?: BuildOptions): M {
    const result = this.sequelize()
      .model(this.modelName)
      .build(record, options);
    return <M>result;
  }

  model(): ModelStatic<M> {
    const result = this.sequelize().model(this.modelName);
    return <ModelStatic<M>>result;
  }

  async bulkCreate(
    records: ReadonlyArray<CreationAttributes<M>>,
    options?: BulkCreateOptions<Attributes<M>>,
  ): Promise<M[]> {
    const result = await this.sequelize()
      .model(this.modelName)
      .bulkCreate.call(this.model(), records, options);
    return <M[]>result;
  }

  async destroy<M extends Model>(
    options?: DestroyOptions<Attributes<M>>,
  ): Promise<number> {
    const result = await this.sequelize()
      .model(this.modelName)
      .destroy(options);
    return result;
  }

  async count(
    options?: Omit<CountOptions<Attributes<M>>, 'group'>,
  ): Promise<number> {
    const result = await this.sequelize().model(this.modelName).count(options);
    return result;
  }

  async update<M extends Model>(
    values: {
      [key in keyof Attributes<M>]?: Attributes<M>[key] | Fn | Col | Literal;
    },
    options: UpdateOptions<Attributes<M>>,
  ): Promise<[affectedCount: number]> {
    const result = await this.sequelize()
      .model(this.modelName)
      .update.call(this.model(), values, options);

    return result;
  }

  initFields(model: any, excludeFields: string[] = []): void {
    const fields: string[] = [];
    let processedString = '';
    const fieldMap: Record<string, string> = {};
    for (const f of Object.values<any>(model.getAttributes())) {
      // if (excludeFields.includes(f.field)) {
      //   continue;
      // }

      fields.push(f.field);
      processedString += `${this.tableName}.${f.field} as ${this.tableName}___${f.field},`;
      fieldMap[f.field] = f.field;
    }
    processedString = processedString.substring(0, processedString.length - 1);
    REPOSITORY_TABLE_FIELDS[this.tableName] = {
      fieldList: fields,
      processedString,
      fieldMap,
      excludeFields,
    };
  }

  async create<
    O extends CreateOptions<Attributes<M>> = CreateOptions<Attributes<M>>,
  >(
    values?: CreationAttributes<M>,
    options?: O,
  ): Promise<
    O extends { returning: false } | { ignoreDuplicates: true } ? void : M
  > {
    const result = await this.sequelize()
      .model(this.modelName)
      .create(values, options);
    return <
      O extends { returning: false } | { ignoreDuplicates: true } ? void : M
    >result;
  }

  private sequelize(): Sequelize {
    return this.sequelizeInstance;
  }
}
