import { BadRequestException } from '@nestjs/common';

import type { CreateUserInput } from '#application/service/user/user.service.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;
const MAX_NAME_LENGTH = 100;

function readString(body: Record<string, unknown>, key: string, maxLength: number): string {
  const value = body[key];
  if (typeof value !== 'string' || value.trim() === '' || value.length > maxLength) {
    throw new BadRequestException(`${key} 는 1~${String(maxLength)}자 문자열이어야 합니다.`);
  }
  return value.trim();
}

export function parseCreateUserBody(body: unknown): CreateUserInput {
  if (typeof body !== 'object' || body === null) {
    throw new BadRequestException('요청 본문이 필요합니다.');
  }
  const record = body as Record<string, unknown>;
  const email = readString(record, 'email', MAX_EMAIL_LENGTH).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new BadRequestException('email 형식이 올바르지 않습니다.');
  }
  return { email, name: readString(record, 'name', MAX_NAME_LENGTH) };
}
