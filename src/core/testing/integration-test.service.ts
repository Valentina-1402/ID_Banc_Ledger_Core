import Dockerode from 'dockerode';
import { AddressInfo, createServer } from 'net';
import { env } from 'process';
import { Sequelize } from 'sequelize-typescript';
import { sequelizeFactory } from '../database/util';
import SequelizeMigrator from './migration';

export class IntegrationTestService {
  private postgresServerContainer?: Dockerode.Container;
  private redisServerContainer?: Dockerode.Container;
  private readonly dockerode: Dockerode;
  private orm?: Sequelize;
  private dbPort: number;
  private sequelizeMigrator: SequelizeMigrator;

  constructor() {
    this.dockerode = new Dockerode();
  }

  private get postgresImageTag(): string {
    return 'postgres:14-bullseye';
  }

  private get redisImageTag(): string {
    return 'redis:6.2-alpine';
  }

  private get dbUser(): string {
    return 'testUser';
  }

  private get dbPassword(): string {
    return 'testDbPassword';
  }

  private get dbName(): string {
    return 'test_db';
  }

  private get dbHost(): string {
    return '0.0.0.0';
  }

  private get redisPassword(): string {
    return 'eMKA7EwVmzoL2WKDmwMtyKVge8oLd3Jd8';
  }

  private get databaseUrl(): string {
    return `postgres://${this.dbUser}:${this.dbPassword}@${this.dbHost}:${this.dbPort}/${this.dbName}`;
  }

  private async setUpEnv() {
    const port = await this.getFreePort();
    env.NODE_ENV = 'test';
    env.DATABASE_URL = this.databaseUrl;
    env.DB_NAME_TEST = this.dbName;
    env.DB_PORT = `${port}`;
    env.DB_USER = this.dbUser;
    env.DB_PASS = this.dbPassword;
    env.DB_HOST = this.dbHost;
    env.DB_DIALECT = 'postgres';
  }

  async initialize(): Promise<void> {
    // SET UP ENV
    await this.setUpEnv();

    // spawn up the postgres server
    await this.spawnPostgresServer();

    // dynamically load Sequelize instance
    const connection = await import('./db-connection');
    this.orm = connection.default;

    let connected = false;

    let count = 0;
    const tolerance = 50000;

    while (!connected) {
      try {
        await this.orm.authenticate();
        connected = true;
      } catch (e) {
        count++;

        if (count === tolerance) {
          console.log(e);
          throw e;
        }
      }
    }

    // setup migrator
    this.sequelizeMigrator = new SequelizeMigrator(this.orm);
    await this.sequelizeMigrator.initialize();

    // Run migration
    await this.migrationUp();
  }

  async cleanUpTestService(): Promise<void> {
    await this.migrationDown();
    await this.destroyPostgresServer();
  }

  async spawnPostgresServer(): Promise<void> {
    this.postgresServerContainer = await this.dockerode.createContainer({
      Env: [
        `POSTGRES_USER=${this.dbUser}`,
        `POSTGRES_PASSWORD=${this.dbPassword}`,
        `POSTGRES_DB=${this.dbName}`,
      ],
      ExposedPorts: { '5432/tcp': {} },
      HostConfig: {
        AutoRemove: true,
        PortBindings: {
          '5432/tcp': [{ HostIP: '0.0.0.0', HostPort: env.DB_PORT }],
        },
      },
      Image: this.postgresImageTag,
    });

    try {
      await this.postgresServerContainer.start();
    } catch (e) {
      console.log('Error starting: ', e);
    }

    // await this.databaseUp();
  }

  async spawnRedisServer(): Promise<void> {
    const port = `${await this.getFreePort()}`;

    env.CORE_REDIS_DSN = `redis://:${this.redisPassword}@0.0.0.0:${port}/0`;
    this.redisServerContainer = await this.dockerode.createContainer({
      Cmd: [
        'redis-server',
        '--save',
        '20',
        '1',
        '--loglevel',
        'warning',
        '--requirepass',
        `${this.redisPassword}`,
      ],
      ExposedPorts: { '6379/tcp': {} },
      HostConfig: {
        // AutoRemove: true,
        PortBindings: {
          '6379/tcp': [{ HostIP: '0.0.0.0', HostPort: port }],
        },
      },
      Image: this.redisImageTag,
    });

    await this.redisServerContainer.start();
  }

  async destroyPostgresServer(): Promise<void> {
    const orm = await this.getOrm();

    await orm.close();
    await this.postgresServerContainer?.remove({ force: true });
  }

  async destroyRedisServer(): Promise<void> {
    await this.redisServerContainer?.remove({ force: true });
  }

  async cleanAllTables(): Promise<void> {
    const orm = await this.getOrm();
    // await orm.drop({});
    try {
      await orm.truncate({ force: true });
    } catch (e) {
      console.log('Truncation Error:', e);
      throw e;
    }
  }

  async migrationUp(): Promise<void> {
    await this.sequelizeMigrator.upAll();
  }

  async migrationDown(): Promise<void> {
    try {
      await this.sequelizeMigrator.downAll();
    } catch (e) {
      console.log(e);
    }
  }

  private async getFreePort(): Promise<number> {
    if (this.dbPort) return this.dbPort;
    return new Promise((resolve, reject) => {
      try {
        const tmpServer = createServer((socket) => {
          socket.end();
        });

        tmpServer.listen();

        const port = (<AddressInfo>tmpServer.address()).port;

        tmpServer.close(() => {
          this.dbPort = port;
          resolve(port);
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  private async getOrm(): Promise<Sequelize> {
    return new Promise(async (resolve) => {
      if (!this.orm) {
        this.orm = sequelizeFactory();

        resolve(this.orm);
      }
      resolve(this.orm);
    });
  }
}
