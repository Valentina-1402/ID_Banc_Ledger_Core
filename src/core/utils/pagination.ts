import { Injectable } from '@nestjs/common';
import {
  FindAndCountOptions,
  IncludeOptions,
  ModelStatic,
  WhereOptions,
} from 'sequelize/types';
import { Model } from 'sequelize-typescript';
import { Op } from 'sequelize';

@Injectable()
export class PaginationService<T extends Model> {
  async fetch({
    model,
    pagination,
    where,
    include,
  }: PaginationInterface<T>): Promise<{
    data: Model<T, T>[];
    total: number;
    page: number;
    totalRecords: number;
  }> {
    return this.paginate({ model, pagination, where, include });
  }
  async paginate({
    model,
    pagination,
    where,
    include,
  }: PaginationInterface<T>): Promise<{
    data: Model<T, T>[];
    total: number;
    page: number;
    totalRecords: number;
  }> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 50;
    const sortField = pagination?.sortField || 'createdAt';
    const sortOrder = pagination?.sortOrder || 'ASC';
    const filter = this.handleFilter(pagination?.filter);
    const offset = (page - 1) * limit;
    const options: Omit<FindAndCountOptions<any>, 'group'> = {
      where: { ...where, ...filter },
      include: include || [],
      limit,
      offset,
      order: sortField ? [[sortField, sortOrder]] : undefined,
    };

    const { count, rows } = await model.findAndCountAll(options);
    const totalRecords = await model.count({ where });

    return {
      data: rows,
      total: count,
      page,
      totalRecords,
    };
  }

  handleSearch(filter: string | object | null | undefined): WhereOptions {
    if (!filter) return {};
    const filterParams = JSON.parse(filter as string);
    const sequelizeConditions: WhereOptions = {};
    for (const [key, value] of Object.entries(filterParams)) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        sequelizeConditions[key] = this.handleFilter(value);
      } else if (Array.isArray(value)) {
        sequelizeConditions[key] = {
          [Op.in]: value,
        };
      } else {
        if (isNaN(Number(value))) {
          sequelizeConditions[key] = { [Op.like]: `%${value}%` };
        } else {
          sequelizeConditions[key] = Number(value);
        }
      }
    }
    return sequelizeConditions;
  }

  handleFilter(filter: string | object | null | undefined): WhereOptions {
    if (!filter) return {};
    const filterParams = JSON.parse(filter as string);
    const sequelizeConditions: WhereOptions = {};
    for (const [key, value] of Object.entries(filterParams)) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        sequelizeConditions[key] = this.handleFilter(value);
      } else if (Array.isArray(value)) {
        sequelizeConditions[key] = {
          [Op.in]: value,
        };
      } else {
        if (isNaN(Number(value))) {
          sequelizeConditions[key] = value;
        } else {
          sequelizeConditions[key] = Number(value);
        }
      }
    }
    return sequelizeConditions;
  }
}

interface PaginationInterface<T extends object> {
  model: ModelStatic<Model<T>>;
  pagination?: IGetQueries;
  where?: WhereOptions<T>;
  include?: IncludeOptions[];
}

export interface IGetQueries {
  search?: string | object;
  filter?: string | object;
  page?: number;
  limit?: number;
  sortField?: string;
  sortOrder?: 'ASC' | 'DESC';
}
