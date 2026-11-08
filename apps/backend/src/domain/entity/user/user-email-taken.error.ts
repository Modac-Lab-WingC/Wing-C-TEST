export class UserEmailTakenError extends Error {
  constructor(readonly email: string) {
    super(`이미 사용 중인 이메일입니다: ${email}`);
    this.name = 'UserEmailTakenError';
  }
}
