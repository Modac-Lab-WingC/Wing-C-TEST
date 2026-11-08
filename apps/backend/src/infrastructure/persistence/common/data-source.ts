import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { DataSource } from 'typeorm';

import { BUILD_ROOT, createDatabaseOptions } from './database-options.js';

const ENV_FILE = resolve(BUILD_ROOT, '../.env');

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

function readEnv(key: string): string {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`환경 변수 ${key} 가 없습니다. apps/backend/.env 를 확인하세요.`);
  }
  return value;
}

export default new DataSource({
  ...createDatabaseOptions(readEnv),
  entities: [`${BUILD_ROOT}/infrastructure/persistence/**/*.orm-entity.js`],
});
