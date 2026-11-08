import { resolve } from 'node:path';

import type { DataSourceOptions } from 'typeorm';

export type ReadEnv = (key: string) => string;

export const BUILD_ROOT = resolve(import.meta.dirname, '../../..');

export function createDatabaseOptions(read: ReadEnv): DataSourceOptions {
  return {
    type: 'mysql',
    host: read('DATABASE_HOST'),
    port: Number(read('DATABASE_PORT')),
    username: read('DATABASE_USERNAME'),
    password: read('DATABASE_PASSWORD'),
    database: read('DATABASE_NAME'),
    charset: 'utf8mb4_unicode_ci',
    timezone: 'Z',
    synchronize: false,
    migrations: [`${BUILD_ROOT}/migrations/*.js`],
    migrationsTableName: 'typeorm_migrations',
  };
}
