import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { type NewUser, User } from '#domain/entity/user/user.entity.js';
import type { UserRepository } from '#domain/repository/user/user.repository.js';

import { UserOrmEntity } from './user.orm-entity.js';

function toDomain(row: UserOrmEntity): User {
  return User.restore({ id: row.id, email: row.email, name: row.name, createdAt: row.createdAt });
}

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(@InjectRepository(UserOrmEntity) private readonly rows: Repository<UserOrmEntity>) {}

  async findAll(): Promise<User[]> {
    const rows = await this.rows.find({ order: { id: 'ASC' } });
    return rows.map(toDomain);
  }

  async findById(id: number): Promise<User | null> {
    const row = await this.rows.findOneBy({ id });
    return row === null ? null : toDomain(row);
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.rows.findOneBy({ email });
    return row === null ? null : toDomain(row);
  }

  async create(user: NewUser): Promise<User> {
    const saved = await this.rows.save(this.rows.create(user));
    return toDomain(saved);
  }
}
