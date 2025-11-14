import * as yup from 'yup';
import { Dialect } from 'sequelize';
import { ENVIRONMENT } from '../constants';

export const dbConfigSchema = yup.object().shape({
  nodeEnv: yup.mixed().oneOf(['development', 'test', 'production']).required(),
  username: yup.string().required(),
  password: yup.string().required(),
  database: yup.string().required(),
  host: yup.string().required(),
  port: yup.number().required(),
  dialect: yup.string().required(),
});

export const dbVariables = {
  nodeEnv: process.env.NODE_ENV,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database:
    process.env.NODE_ENV === ENVIRONMENT.PRODUCTION
      ? process.env.DB_NAME_PRODUCTION
      : process.env.DB_NAME_DEVELOPMENT,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  dialect: process.env.DB_DIALECT as Dialect,
};
