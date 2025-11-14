import { compileJsonQuery, normalizeString } from './dbquery-join';
import {
  PaginationInput,
  PaginatedResponse,
  PaginatedResponseWithJoins,
} from '../../../core/types/types';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const normalize = require('normalize-object');
import { sequelizeFactory } from '../../database/util';
import { QueryTypes } from 'sequelize';
import { REPOSITORY_TABLE_FIELDS } from 'src/core/constants';
// import { Client } from 'pg';

// const pgClient = new Client({
//   connectionString: process.env.DATABASE_URL,
// });
// let isConnected = false;

// async function connectDb(): Promise<void> {
//   if (!isConnected) {
//     console.time('PG connection');
//     await pgClient.connect();
//     isConnected = true;
//     console.timeEnd('PG connection');
//   }
// }

export async function fetchData<T>(params: {
  tableName: string;
  pagination?: PaginationInput;
}): Promise<PaginatedResponse<T>> {
  const pageNumber = params.pagination?.pageNumber ?? 1;
  const pageSize = params.pagination?.pageSize ?? 50;
  const offset = (pageNumber - 1) * pageSize;
  const order = params.pagination?.order === 'NEWEST_FIRST' ? 'DESC' : 'ASC';
  const filter = params.pagination?.filter ?? {};
  const sequelize = sequelizeFactory();

  const compiledQuery = compileJsonQuery(
    {
      ...filter,
      $ext: {
        $limit: pageSize,
        $offset: offset,
        $orderby: { key: 'created_at', order },
        $join: params.pagination?.join?.joins,
      },
    },
    params.tableName,
  );

  // console.log(`SQL: ${JSON.stringify(compiledQuery)}`);

  const resp = await sequelize.query(compiledQuery.mainQuery);
  const countQueryResp = await sequelize.query(compiledQuery.countQuery);
  const countTotal = countQueryResp[0] as [{ count: string }];

  return {
    list: <T[]>resp[0].map((d) => {
      return normalize(d, 'camel');
    }),
    vector: resp[0].length,
    total: Number(countTotal[0].count),
  };
}

export async function fetchJoinData<T>(params: {
  tableName: string;
  pagination?: PaginationInput;
}): Promise<PaginatedResponseWithJoins<T>> {
  const pageNumber = params.pagination?.pageNumber ?? 1;
  const pageSize = params.pagination?.pageSize ?? 50;
  const offset = (pageNumber - 1) * pageSize;
  const order = params.pagination?.order === 'NEWEST_FIRST' ? 'DESC' : 'ASC';
  const filter = params.pagination?.filter ?? {};
  const sequelize = sequelizeFactory();

  // connectDb();

  console.log('TYPE:', params.pagination?.join?.type);

  console.time('Compile Query');
  const compiledQuery = compileJsonQuery(
    {
      ...filter,
      $ext: {
        $limit: pageSize,
        $offset: offset,
        $orderby: { key: 'created_at', order },
        $join: params.pagination?.join?.joins,
        $joinType: params.pagination?.join?.type,
      },
    },
    params.tableName,
  );
  console.timeEnd('Compile Query');

  // console.log(`SQL: ${JSON.stringify(compiledQuery)}`);
  // console.log('PAGINATION INPUT:', JSON.stringify(params.pagination));

  console.time('MainQuery');
  const resp = await sequelize.query(compiledQuery.mainQuery, {
    type: QueryTypes.SELECT,
  });
  console.timeEnd('MainQuery');

  // PG client
  // console.time('PG_CLIENT_MainQuery');
  // const res = await pgClient.query(compiledQuery.mainQuery);
  // console.timeEnd('PG_CLIENT_MainQuery');
  // const rows = <Record<string, unknown>[]>res.rows;
  // console.log('ROWS:', rows.length);
  // const resp = rows;
  // PG client End

  // COUNT QUERY
  console.time('CountQuery');
  const countQueryResp = await sequelize.query(compiledQuery.countQuery);
  console.timeEnd('CountQuery');
  const countTotal = countQueryResp[0] as [{ count: string }];

  // console.time('CountQuery');
  // const countQueryResp = await pgClient.query(compiledQuery.countQuery);
  // const countTotal = countQueryResp.rows as [{ count: string }];
  // console.timeEnd('CountQuery');

  const includeList: {
    data: T;
    includes?: Record<string, any>;
  }[] = [];

  function extractTbName(aliasField: string): {
    tableName: string;
    fieldName: string;
  } {
    const split = aliasField.split('___');
    if (split.length === 2) {
      return {
        tableName: split[0],
        fieldName: split[1],
      };
    } else {
      return {
        tableName: '',
        fieldName: split[0],
      };
    }
  }

  console.time('DATA_PROCESS');
  for (const d of resp) {
    const mainData: any = {};
    const includes: any = {};

    for (const k of Object.keys(<any>d)) {
      const { tableName, fieldName } = extractTbName(k);
      if (tableName) {
        const normTableName = normalizeString(tableName, 'camel');
        if (!includes[normTableName]) {
          includes[normTableName] = {};
        }

        if (
          !REPOSITORY_TABLE_FIELDS[tableName].excludeFields.includes(fieldName)
        ) {
          includes[normTableName][normalizeString(fieldName, 'camel')] = (<any>(
            d
          ))[k];
        }
      } else {
        if (
          !REPOSITORY_TABLE_FIELDS[params.tableName].excludeFields.includes(k)
        ) {
          const normField = normalizeString(k, 'camel');
          mainData[normField] = (<any>d)[k];
        }
      }
    }

    const newIncludeList: Record<string, any> = {};
    for (const tbl in includes) {
      if (includes[tbl]['id']) {
        newIncludeList[tbl] = includes[tbl];
      }
    }

    includeList.push({
      data: mainData,
      includes: newIncludeList,
    });
  }

  console.timeEnd('DATA_PROCESS');

  return {
    list: includeList,
    vector: resp.length,
    total: Number(countTotal[0].count),
  };
}
