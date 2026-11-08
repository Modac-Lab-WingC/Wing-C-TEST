export class UserNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`사용자를 찾을 수 없습니다: ${String(id)}`);
    this.name = 'UserNotFoundError';
  }
}
