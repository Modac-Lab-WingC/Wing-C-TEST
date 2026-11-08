import type { User } from '#domain/entity/user/user.entity.js';

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}

export function toUserResponse(user: User): UserResponse {
  const { id, email, name, createdAt } = user.attributes;
  return { id, email, name, createdAt: createdAt.toISOString() };
}
