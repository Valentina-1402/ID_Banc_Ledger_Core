import { Sequelize, SequelizeOptions } from 'sequelize-typescript';
import { ENVIRONMENT } from '../constants';
import Tracing from '../utils/tracer.util';
import dotenv from 'dotenv';

dotenv.config();

function connectionPoolConfig() {
  const serviceName = process.argv[2];

  switch (serviceName) {
    case 'worker':
      // console.log('using WORKER SERVICE CONNECTION POOL CONFIG...');
      return {
        max: 120,
        min: 0,
        acquire: 30000,
        idle: 10000,
        evict: 10000,
      };
    case 'app':
      // console.log('using APP SERVICE CONNECTION POOL CONFIG...');
      return {
        max: 100,
        min: 0,
        acquire: 30000,
        idle: 10000,
        evict: 10000,
      };
    default:
      // console.log('using DEFAULT SERVICE CONNECTION POOL CONFIG...');
      return {
        max: 80,
        min: 0,
        acquire: 30000,
        idle: 10000,
        evict: 10000,
      };
  }
}

// function extractConnection() {
//   let databaseString: any = process.env.DATABASE_URL;
//   const connection = {
//     host: '',
//     dbname: '',
//     user: '',
//     password: '',
//     port: '',
//   };
//   if (databaseString) {
//     databaseString = databaseString.replace('postgres://', '').split(':');
//     const [password, host] = databaseString[1].split('@');
//     const [port, dbname] = databaseString[2].split('/');
//     connection.dbname = dbname;
//     connection.host = host;
//     connection.password = password;
//     connection.port = port;
//     connection.user = databaseString[0];
//   }

//   return connection;
// }

export function sequelizeFactory() {
  let config: DbConfigs;

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const databaseConfig = require('./database.config');

  switch (process.env.NODE_ENV as string) {
    case ENVIRONMENT.DEVELOPMENT:
      config = databaseConfig.development;
      break;
    case ENVIRONMENT.TEST:
      config = databaseConfig.test;
      break;
    case ENVIRONMENT.PRODUCTION:
      config = databaseConfig.production;
      break;
    default:
      config = databaseConfig.development;
  }

  // console.log(config.url, 'config.url>>>');
  // const dbConfigInfo = extractConnection();

  const sequelize = new Sequelize(config.url, {
    dialect: config.dialect,
    models: [__dirname + '/models'],
    // replication: {
    //   read: [
    //     {
    //       host: config.replica_host,
    //     },
    //   ],
    //   write: {
    //     host: dbConfigInfo.host,
    //   },
    // },
    // pool: {
    //   max: 5,
    //   min: 0,
    // },
    pool: connectionPoolConfig(),
    // logging:
    //   process.env.NODE_ENV !== ENVIRONMENT.TEST ? console.log : console.log,
    logging: (sql, queryObject) => {
      // push to tracer
      Tracing.databaseTracing(sql, queryObject);
    },
    // ssl: true,
    dialectOptions: {
      // ssl: {
      //   require: true,
      //   rejectUnauthorized: false,
      // },
    },
  });
  return sequelize;
}

interface DbConfigs extends SequelizeOptions {
  url: string;
  replica_host: string;
}
