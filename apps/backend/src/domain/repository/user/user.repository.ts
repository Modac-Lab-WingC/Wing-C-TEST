import type { NewUser, User } from '#domain/entity/user/user.entity.js';

export const USER_REPOSITORY = Symbol('UserRepository');

export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: number): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: NewUser): Promise<User>;
}
