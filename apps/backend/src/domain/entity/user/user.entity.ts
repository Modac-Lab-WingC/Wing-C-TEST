export interface UserState {
  readonly id: number;
  readonly email: string;
  readonly name: string;
  readonly createdAt: Date;
}

export interface NewUser {
  readonly email: string;
  readonly name: string;
  readonly createdAt: Date;
}

export class User {
  private constructor(private readonly state: UserState) {}

  static restore(state: UserState): User {
    return new User(state);
  }

  get id(): number {
    return this.state.id;
  }

  get attributes(): Readonly<UserState> {
    return this.state;
  }
}
