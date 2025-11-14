// eslint-disable-next-line @typescript-eslint/no-var-requires
const normalize = require('normalize-object');

function dbEscape(value: number | string) {
  return `'${value}'`;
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

function decodeOp(obj: any) {
  let op, lvalue, rvalue, t;
  for (const key in obj) {
    const k: Record<string, any> = {};
    k[key] = key;
    const snakeCase = normalize(k, 'snake');

    // lvalue = key;
    lvalue = Object.keys(snakeCase)[0];
    t = obj[key];
    break;
  }
  if (typeof t === 'object' && t !== null) {
    for (const key in t) {
      op = key;
      rvalue = t[op];
    }
  } else if (typeof t === 'number' || typeof t === 'string') {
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

function parseJsonQuery(jsonObj: any): string {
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
          whereClause += decodeOp(dataObj);
        } else {
          whereClause += decodeOp(dataObj);
        }
      } else {
        // Object: This part is a Number, String, or Array of Numbers / Strings)
        whereClause += decodeOp(dataObj);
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

export function compileJsonQuery(query: any) {
  // check whether there is an $ext property
  let ext;
  if (query.$ext) {
    ext = query.$ext;
    delete query['$ext'];
  }

  const queryString = parseJsonQuery(query);

  // add the extension to the query string
  // ext && queryString
  if (ext) {
    let extString = '';
    if (ext['$orderby']) {
      const asc = ext['$orderby']['order'] === 'ASC' ? 'ASC' : 'DESC';
      extString = ` ORDER BY ${ext['$orderby']['key']} ${asc} `;
    }

    if (ext['$offset']) {
      extString += ` OFFSET ${ext['$offset']}`;
    }

    if (ext['$limit']) {
      extString += ` LIMIT ${ext['$limit']} `;
    }

    return (queryString || '1 = 1') + extString;
  } else return queryString || '1 = 1';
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

// console.log('+========================================+');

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

// console.log('+========================================+');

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

// console.log('+========================================+');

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
