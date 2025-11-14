// eslint-disable-next-line @typescript-eslint/no-var-requires
const normalize = require('normalize-object');

function dbEscape(value: number | string) {
  return `'${value}'`;
}

export function normalizeString(strValue: string, normType = 'snake'): string {
  const k: Record<string, any> = {};
  k[strValue] = strValue;
  const snakeCase = normalize(k, normType);

  return Object.keys(snakeCase)[0];
}

function isOperator(token: string | undefined) {
  if (typeof token !== 'string') return 0;

  switch (token) {
    case '$and':
      return 1;
    case '$or':
      return 2;
    case '$lt':
      return 3;
    case '$lte':
      return 4;
    case '$gt':
      return 5;
    case '$gte':
      return 6;
    case '$ne':
      return 7;
    case '$in':
      return 8;
    case '$nin':
      return 9;
    case 'like':
      return 10;
    case 'ilike':
      return 11;
  }

  // check for $or-*
  if (
    token[0] === '$' &&
    token[1] === 'o' &&
    token[2] === 'r' &&
    token[3] === '-'
  ) {
    return 2;
  }

  // check for $and-*
  if (
    token[0] === '$' &&
    token[1] === 'a' &&
    token[2] === 'n' &&
    token[3] === 'd' &&
    token[4] === '-'
  ) {
    return 1;
  }

  return 0;
}

function decodeOpWithJoin(obj: any, tableName = '') {
  let op, lvalue, rvalue, t;
  for (const key in obj) {
    const k: Record<string, any> = {};
    k[key] = key;
    const snakeCase = normalize(k, 'snake');

    // lvalue = key;
    if (tableName) {
      lvalue = Object.keys(snakeCase)[0];
      lvalue = `${tableName}.${lvalue}`;
      t = obj[key];
    } else {
      lvalue = Object.keys(snakeCase)[0];
      t = obj[key];
    }

    break;
  }
  if (typeof t === 'object' && t !== null) {
    for (const key in t) {
      op = key;
      rvalue = t[op];
    }
  } else if (
    typeof t === 'number' ||
    typeof t === 'string' ||
    typeof t === 'boolean' ||
    typeof t === 'bigint'
  ) {
    rvalue = t;
  } else return '';

  if (Array.isArray(rvalue)) {
    rvalue = rvalue.map((item) => `'${item}'`);
    if (!rvalue.length) {
      rvalue.push(`'_'`);
    }
  }

  switch (op) {
    case '$lt':
      return `${lvalue} < ${dbEscape(rvalue)}`;
    case '$lte':
      return `${lvalue} <= ${dbEscape(rvalue)}`;
    case '$gt':
      return `${lvalue} > ${dbEscape(rvalue)}`;
    case '$gte':
      return `${lvalue} >= ${dbEscape(rvalue)}`;
    case '$ne':
      return `${lvalue} <> ${dbEscape(rvalue)}`;
    case '$in':
      return `${lvalue} in (${rvalue})`;
    case '$nin':
      return `${lvalue} not in (${rvalue})`;
    case '$like':
      return `${lvalue} like ${dbEscape(rvalue)}`;
    case '$ilike':
      return `${lvalue} ilike ${dbEscape(rvalue)}`;
    default:
      return `${lvalue} = ${dbEscape(rvalue)}`;
  }
}

function parseJsonQuery(jsonObj: any, tableName = ''): string {
  let whereClause = '';
  const OR = 2;
  const AND = 1;
  const IN = 8;
  const NOT_IN = 9;
  const opMap = {
    1: 'AND',
    2: 'OR',
    8: 'IN',
    9: 'NIN',
  };

  function loopThroughJSON(obj: any, oprator: number) {
    const n = Object.keys(obj).length;
    let j = 0;

    for (const key in obj) {
      const dataObj = <Record<string, any>>{};
      dataObj[key] = obj[key];

      const operator = isOperator(key);

      if (typeof obj[key] === 'object') {
        if (operator === OR || operator === AND) {
          if (Array.isArray(obj[key])) {
            whereClause += '(';

            // loop through the array of objects
            for (let i = 0; i < obj[key].length; i++) {
              const numberOfKeys = Object.keys(obj[key][i]).length;

              if (numberOfKeys > 1) {
                whereClause += '(';
                loopThroughJSON(obj[key][i], AND);
                whereClause += ')';
              } else {
                loopThroughJSON(obj[key][i], operator);
              }

              if (i < obj[key].length - 1) {
                whereClause += ' ' + opMap[operator] + ' ';
              }
            }

            whereClause += ')';
          } else {
            // call function recursively for object
            loopThroughJSON(dataObj, oprator);
          }
        } else if (operator === IN || operator === NOT_IN) {
          whereClause += decodeOpWithJoin(dataObj, tableName);
        } else {
          whereClause += decodeOpWithJoin(dataObj, tableName);
        }
      } else {
        // Object: This part is a Number, String, or Array of Numbers / Strings)
        whereClause += decodeOpWithJoin(dataObj, tableName);
      }

      if (j < n - 1) {
        whereClause += ' ' + opMap[oprator as keyof typeof opMap] + ' ';
      }
      j++;
    }
  }

  loopThroughJSON(jsonObj, AND);

  return whereClause;
}

export function compileJsonQuery(query: any, tableName = 'main_table') {
  // check whether there is an $ext property
  let ext: any;
  if (query.$ext) {
    ext = query.$ext;
    delete query['$ext'];
  }

  const queryString = parseJsonQuery(query, ext['$join'] ? tableName : '');

  function generateJoinClause(
    join: any,
    options?: {
      isMainQuery: boolean;
    },
  ): string {
    if (!options || options.isMainQuery) {
      // do a typecast if column type is given
      const columnTypecast = `${join.relation.commonType ? '::' : ''}${
        join.relation.commonType ?? ''
      }`;
      const joinClause = `(${tableName}.${normalizeString(
        join.relation.mainColumn,
      )}${columnTypecast} = ${join.table}.${normalizeString(
        join.relation.joinColumn,
      )}${columnTypecast} or ${tableName}.${normalizeString(
        join.relation.mainColumn,
      )}${columnTypecast} is null)`;

      return joinClause;
    } else {
      const columnTypecast = `${join.relation.commonType ? '::' : ''}${
        join.relation.commonType ?? ''
      }`;
      const joinClause = `${tableName}.${normalizeString(
        join.relation.mainColumn,
      )}${columnTypecast} = ${join.table}.${normalizeString(
        join.relation.joinColumn,
      )}${columnTypecast}`;

      return joinClause;
    }
  }

  function generateExtensionStr(extObj: any, tbName: string): string {
    let extString = '';

    if (extObj['$orderby']) {
      const asc = extObj['$orderby']['order'] === 'ASC' ? 'ASC' : 'DESC';
      extString = tbName
        ? ` ORDER BY ${tbName}.${normalizeString(
            extObj['$orderby']['key'],
          )} ${asc} `
        : ` ORDER BY ${extObj['$orderby']['key']} ${asc} `;
    }

    if (extObj['$offset']) {
      extString += ` OFFSET ${extObj['$offset']}`;
    }

    if (extObj['$limit']) {
      extString += ` LIMIT ${extObj['$limit']} `;
    }

    return extString;
  }

  // add the extension to the query string
  if (ext) {
    let mainQuery = '';
    let countQuery = '';
    const SELECT_KEYWORD = 'SELECT DISTINCT';
    const countFn = (tbName: string) => {
      return `count(distinct ${tbName}.*)`;
    };

    // Handle joins
    let joinString = '';
    let joinString2 = '';
    const joinTables: string[] = [];
    const joinTableColumnMap = new Map<string, string>();
    const includes: string[] = [];

    if (ext['$join']) {
      for (const join of ext['$join']) {
        if (join.table && join.on && join.relation) {
          const joinClause = generateJoinClause(join);
          const joinCondition = parseJsonQuery(join.on, join.table);
          joinTables.push(join.table);
          joinTableColumnMap.set(join.table, join.relation.mainColumn);

          if (join.include) {
            includes.push(join.table);
          }

          joinString += ` INNER JOIN ${join.table} ON ${joinClause} ${
            joinCondition ? ' AND ' : ''
          } ${joinCondition} `;

          joinString2 += ` INNER JOIN ${join.table} ON ${generateJoinClause(
            join,
            {
              isMainQuery: false,
            },
          )} ${joinCondition ? ' AND ' : ''} ${joinCondition} `;
        }
      }

      const extString = generateExtensionStr(ext, tableName);

      countQuery = `SELECT ${countFn(
        tableName,
      )} FROM ${tableName} ${joinString} WHERE ${queryString || '1 = 1'}`;
      mainQuery = `${SELECT_KEYWORD} ${tableName}.* FROM ${tableName} ${joinString} WHERE ${
        queryString || '1 = 1'
      }${extString}`;
    } else {
      countQuery = `SELECT count(*) FROM ${tableName} WHERE ${
        queryString || '1 = 1'
      }`;
    }

    if (includes.length && joinTables.length) {
      const joinQueries = [];
      for (const includeTable of includes) {
        if (joinTables.includes(includeTable)) {
          joinQueries.push([
            includeTable,
            `${SELECT_KEYWORD} ${includeTable}.* FROM ${tableName} ${joinString2} WHERE ${
              queryString || '1 = 1'
            }${generateExtensionStr(ext, includeTable)}`,
            `${joinTableColumnMap.get(includeTable)}`,
          ]);
        }
      }

      return {
        countQuery,
        mainQuery,
        joinQueries,
      };
    } else if (joinTables.length) {
      // const joinQueries = joinTables.map((tb) => {
      //   return [
      //     tb,
      //     `SELECT ${tb}.* FROM ${tableName} ${joinString} WHERE ${
      //       queryString || '1 = 1'
      //     }${generateExtensionStr(ext, tableName)}`,
      //   ];
      // });
      return {
        countQuery,
        mainQuery,
        joinQueries: [],
      };
    } else {
      return {
        countQuery,
        mainQuery: `SELECT * FROM ${tableName} ${joinString} WHERE ${
          queryString || '1 = 1'
        }${generateExtensionStr(ext, tableName)}`,
        joinQueries: [],
      };
    }
  } else {
    return {
      countQuery: `SELECT count(*) FROM ${tableName} WHERE ${
        queryString || '1 = 1'
      }`,
      mainQuery: `SELECT * FROM ${tableName} WHERE ${queryString || '1 = 1'}`,
      joinQueries: [],
    };
  }
}

//
//
//
/* **************** EXAMPLES ******************** */

// console.log(
//   compileJsonQuery({
//     id: {
//       $in: ['4', '3'],
//     },
//     $or: [
//       {
//         expires_at: 1697848479620,
//       },
//       {
//         tokenType: {
//           $in: ['magic_link', 'password_reset', 'login_link', 'test_type'],
//           // $in: ['4', '3'],
//         },
//       },
//     ],
//   }),
// );

// console.log('+=====+');

// console.log(
//   compileJsonQuery({
//     '$or-0': [{ fee: { $lte: 9.053 } }, { fee: { $gte: 15.432 } }],
//     '$or-1': [
//       { price: { $lte: 1 } },
//       { amount: { $gt: 7 } },
//       { FirstName: 'Israel' },
//     ],
//     '$or-2': [{ id: { $lt: 1 } }, { id: { $gt: 7 } }, { id: 9 }],
//     bread: 'tea',
//     '$or-3': [
//       { bmi: { $lt: 4.5 } },
//       { weight: { $gt: 90 } },
//       { id: 9, money: 5000, grant: { $lte: 40 } },
//     ],
//   }),
// );

// console.log('+=====+');

// console.log(
//   compileJsonQuery({
//     '$or-0': [{ fee: { $lte: 9.053 } }, { fee: { $gte: 15.432 } }],
//     '$or-1': [
//       { price: { $lte: 1 } },
//       { amount: { $gt: 7 } },
//       { FirstName: 'Israel' },
//     ],
//     '$or-2': [{ id: { $lt: 1 } }, { id: { $gt: 7 } }, { id: 9 }],
//     Adam: 'Eve',
//   }),
// );

// console.log('+=====+');

// console.log(
//   compileJsonQuery({
//     age: { $lt: 5 },
//     $and: [
//       { price: { $lte: 1 } },
//       { amount: { $gt: 7 } },
//       { FirstName: 'Israel' },
//       {
//         $or: [
//           { bmi: { $lt: 4.5 } },
//           { weight: { $gt: 90 } },
//           { id: 9, money: 5000, grant: { $lte: 40 } },
//         ],
//       },
//     ],
//     $ext: {
//       $limit: 3,
//       $orderby: { key: 'name', order: 'ASC' },
//     },
//   }),
// );

// console.log(
//   compileJsonQuery3({
//     age: { $lt: 5 },
//     $and: [
//       { price: { $lte: 1 } },
//       { amount: { $gt: 7 } },
//       { FirstName: 'Israel' },
//       {
//         $or: [
//           { bmi: { $lt: 4.5 } },
//           { weight: { $gt: 90 } },
//           { id: 9, money: 5000, grant: { $lte: 40 } },
//         ],
//       },
//     ],
//     $ext: {
//       $limit: 3,
//       $orderby: { key: 'name', order: 'ASC' },

//       $join: [
//         {
//           table: 'users',
//           relation: {
//             mainColumn: 'id',
//             joinColumn: 'userId',
//           },
//           on: {
//             id: 49,
//             idName: 'Hello name',
//           },
//         },
//         {
//           table: 'organizations',
//           on: {
//             parentId: 'ID-943933',
//             amount: {
//               $gt: 6000,
//             },
//           },
//         },
//         // { table: 'orders', on: 'main_table.id = orders.user_id' },
//       ],
//     },
//   }),
// );

// console.log(
//   compileJsonQuery(
//     {
//       $and: [{ createdAt: { $lte: 1697028288529 } }, { status: 'active' }],
//       $ext: {
//         $limit: 3,
//         $orderby: { key: 'created_at', order: 'ASC' },

//         $include: ['users', 'organizations'],
//         $distinct: true,

//         $join: [
//           {
//             table: 'users',
//             relation: {
//               mainColumn: 'ownerId',
//               joinColumn: 'id',
//               commonType: 'varchar',
//             },
//             on: {
//               emailAddress: {
//                 $ne: 'devsuper@cafeonehq.com',
//               },
//             },
//           },
//           {
//             table: 'organizations',
//             relation: {
//               mainColumn: 'organizationId',
//               joinColumn: 'id',
//               commonType: 'varchar',
//             },
//             on: {
//               size: 21,
//               verificationStatus: 'awaiting',
//             },
//           },
//           // { table: 'orders', on: 'main_table.id = orders.user_id' },
//         ],
//       },
//     },
//     'wallets',
//   ),
// );

// console.log(
//   compileJsonQuery(
//     {
//       $and: [{ createdAt: { $lte: 1697028288529 } }, { status: 'active' }],
//       $ext: {
//         $limit: 3,
//         $orderby: { key: 'created_at', order: 'ASC' },

//         $include: ['users', 'organizations'],
//         $distinct: true,
//       },
//     },
//     'wallets',
//   ),
// );
