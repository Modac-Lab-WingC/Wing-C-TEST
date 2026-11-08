import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule, type TypeOrmModuleOptions } from '@nestjs/typeorm';

import { createDatabaseOptions } from './database-options.js';

function createTypeOrmOptions(config: ConfigService): TypeOrmModuleOptions {
  return {
    ...createDatabaseOptions((key) => config.getOrThrow<string>(key)),
    autoLoadEntities: true,
    migrationsRun: config.get<string>('DATABASE_MIGRATIONS_RUN') === 'true',
  };
}

@Module({
  imports: [TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: createTypeOrmOptions })],
})
export class DatabaseModule {}
