import { BadRequestException } from '@nestjs/common';

const MAX_CANDIDATE_ID_LENGTH = 100;
const CANDIDATE_ID_PATTERN = /^[\p{L}\p{N}._@+-]+$/u;

export function parseCandidateId(value: unknown): string {
  const candidateId = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (candidateId === '' || candidateId.length > MAX_CANDIDATE_ID_LENGTH || !CANDIDATE_ID_PATTERN.test(candidateId)) {
    throw new BadRequestException('응시자 ID 는 1~100자의 글자·숫자·._@+- 로 입력해 주세요.');
  }
  return candidateId;
}
