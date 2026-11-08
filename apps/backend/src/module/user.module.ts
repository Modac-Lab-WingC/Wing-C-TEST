import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserService } from '#application/service/user/user.service.js';
import { USER_REPOSITORY } from '#domain/repository/user/user.repository.js';
import { TypeOrmUserRepository } from '#infrastructure/persistence/user/typeorm-user.repository.js';
import { UserOrmEntity } from '#infrastructure/persistence/user/user.orm-entity.js';
import { UserController } from '#presentation/controller/user/user.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  controllers: [UserController],
  providers: [{ provide: USER_REPOSITORY, useClass: TypeOrmUserRepository }, UserService],
})
export class UserModule {}
