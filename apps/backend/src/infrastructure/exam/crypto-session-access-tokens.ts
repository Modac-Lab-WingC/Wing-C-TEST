import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import type {
  IssuedSessionAccessToken,
  SessionAccessTokens,
} from '#domain/repository/exam/session-access-token.repository.js';

const TOKEN_BYTES = 32;

function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

@Injectable()
export class CryptoSessionAccessTokens implements SessionAccessTokens {
  issue(): IssuedSessionAccessToken {
    const token = randomBytes(TOKEN_BYTES).toString('base64url');
    return { token, hash: sha256Hex(token) };
  }

  matches(token: string, hash: string): boolean {
    const presented = Buffer.from(sha256Hex(token), 'hex');
    const stored = Buffer.from(hash, 'hex');
    return presented.length === stored.length && timingSafeEqual(presented, stored);
  }
}
