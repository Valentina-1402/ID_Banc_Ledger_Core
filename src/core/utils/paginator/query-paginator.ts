import { compileJsonQuery } from './dbquery-join';
import { PaginationInput, PaginatedResponse } from '../../../core/types/types';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const normalize = require('normalize-object');
import { sequelizeFactory } from '../../database/util';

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

  const whereClause = compileJsonQuery({
    ...filter,
    $ext: {
      $limit: pageSize,
      $offset: offset,
      $orderby: { key: 'created_at', order },
    },
  });

  const countWhereClause = compileJsonQuery({ ...filter });

  console.log(`select * from ${params.tableName} where ${whereClause}`);
  const sqlStr = `select * from ${params.tableName} where ${whereClause}`;
  const sqlCountStr = `select count(*) from ${params.tableName} where ${countWhereClause}`;
  const resp = await sequelize.query(sqlStr);
  const countQueryResp = await sequelize.query(sqlCountStr);
  const countTotal = countQueryResp[0] as [{ count: string }];

  return {
    list: <T[]>resp[0].map((d) => {
      return normalize(d, 'camel');
    }),
    vector: resp[0].length,
    total: Number(countTotal[0].count),
  };
}
