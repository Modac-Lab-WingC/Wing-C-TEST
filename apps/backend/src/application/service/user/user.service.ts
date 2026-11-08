import { Inject, Injectable } from '@nestjs/common';

import { UserEmailTakenError } from '#domain/entity/user/user-email-taken.error.js';
import { UserNotFoundError } from '#domain/entity/user/user-not-found.error.js';
import type { User } from '#domain/entity/user/user.entity.js';
import { USER_REPOSITORY, type UserRepository } from '#domain/repository/user/user.repository.js';

export interface CreateUserInput {
  readonly email: string;
  readonly name: string;
}

@Injectable()
export class UserService {
  constructor(@Inject(USER_REPOSITORY) private readonly users: UserRepository) {}

  list(): Promise<User[]> {
    return this.users.findAll();
  }

  async get(id: number): Promise<User> {
    const user = await this.users.findById(id);
    if (user === null) {
      throw new UserNotFoundError(id);
    }
    return user;
  }

  async create(input: CreateUserInput, now: Date = new Date()): Promise<User> {
    const existing = await this.users.findByEmail(input.email);
    if (existing !== null) {
      throw new UserEmailTakenError(input.email);
    }
    return this.users.create({ ...input, createdAt: now });
  }
}
