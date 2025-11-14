// const Sequelize = require('sequelize');
import { Sequelize } from 'sequelize-typescript';
import { QueryTypes } from 'sequelize';

import fs from 'fs';

const MIGRATIONS_PATH = __dirname + '/../database/migrations';

const SEQUELIZE_META = 'SequelizeMeta'.toLowerCase();
const SEQUELIZE_META_MIGRATIONS = 'SequelizeMetaMigrations'.toLowerCase();

console.log(MIGRATIONS_PATH);

class SequelizeMigrationOperations {
  db: Sequelize;
  constructor(sequelize: Sequelize) {
    this.db = sequelize;
  }

  async initialize(): Promise<void> {
    try {
      await this.db.query(
        `CREATE TABLE IF NOT EXISTS "${SEQUELIZE_META}" ("name" VARCHAR(255) NOT NULL UNIQUE , PRIMARY KEY ("name"));`,
        {
          type: QueryTypes.UPDATE,
        },
      );
      await this.db.query(
        `CREATE TABLE IF NOT EXISTS "${SEQUELIZE_META_MIGRATIONS}" ("revision" INTEGER NOT NULL UNIQUE , "name" VARCHAR(255) NOT NULL, "state" JSON NOT NULL, PRIMARY KEY ("revision"));`,
        {
          type: QueryTypes.UPDATE,
        },
      );
    } catch (e) {
      console.log('ERRRRRRR:', e);
    }
  }

  async getAllMigrations() {
    const migrations = fs.readdirSync(MIGRATIONS_PATH);
    try {
      const dbMigrations = await this.db.query(
        `SELECT * FROM ${SEQUELIZE_META}`,
        {
          type: QueryTypes.SELECT,
        },
      );

      const pendingMigrations = [],
        completedMigrations = [];
      for (const migration of migrations) {
        const isExistsInDatabase = dbMigrations.find(
          (obj: any) => obj.name == migration,
        );
        if (isExistsInDatabase) {
          completedMigrations.push(migration);
        } else {
          pendingMigrations.push(migration);
        }
      }

      return {
        migrations,
        completedMigrations,
        pendingMigrations,
      };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async up(migrationFileName: string) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const migration = require(MIGRATIONS_PATH + `/${migrationFileName}`);
    const result = await migration.up(this.db.getQueryInterface(), Sequelize);
    await this.db.query(`INSERT INTO "${SEQUELIZE_META}" VALUES(:name)`, {
      type: QueryTypes.INSERT,
      replacements: { name: migrationFileName },
    });
    return result;
  }

  async down(migrationFileName: string) {
    const output: any[] = [];
    if (!migrationFileName) return output;

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const migration = require(MIGRATIONS_PATH + `/${migrationFileName}`);

    const result = await migration
      .down(this.db.getQueryInterface(), Sequelize)
      .catch((error: any) => console.log(error));

    await this.db.query(`DELETE FROM "${SEQUELIZE_META}" WHERE name=(:name)`, {
      type: QueryTypes.DELETE,
      replacements: { name: migrationFileName },
    });

    return result;
  }

  async downLatest() {
    const output = [];
    const { completedMigrations } = await this.getAllMigrations();
    const latestMigration = completedMigrations[completedMigrations.length - 1];
    output.push(await this.down(latestMigration));
    return output;
  }

  async downAll() {
    const output = [];
    const { completedMigrations } = await this.getAllMigrations();
    for (let i = 0, c = completedMigrations.length; i < c; i++) {
      output.push(await this.down(completedMigrations[i]));
    }
    return output;
  }

  async upAll() {
    const { pendingMigrations } = await this.getAllMigrations();
    const output = [];
    for (let i = 0, c = pendingMigrations.length; i < c; i++) {
      output.push(await this.up(pendingMigrations[i]));
    }
    return output;
  }
}

export default SequelizeMigrationOperations;
