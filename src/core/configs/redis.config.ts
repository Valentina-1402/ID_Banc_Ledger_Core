import { config } from 'dotenv';

config();

const REDIS_PORT = Number(process.env.REDIS_PORT ?? 6379);
const REDIS_HOST = process.env.REDIS_HOST ?? 'localhost';
const REDIS_USERNAME = process.env.REDIS_USERNAME ?? 'default';
const REDIS_PASSWORD = process.env.REDIS_PASSWORD ?? '';

let redisUrl = '';

if (REDIS_USERNAME && REDIS_PASSWORD) {
  redisUrl = `redis://${REDIS_USERNAME}:${REDIS_PASSWORD}@${REDIS_HOST}:${REDIS_PORT}`;
} else {
  redisUrl = `redis://${REDIS_HOST}:${REDIS_PORT}`;
}

export const redisService = {
  port: REDIS_PORT,
  username: REDIS_USERNAME,
  password: REDIS_PASSWORD,
  host: REDIS_HOST,
  url: redisUrl,
};
