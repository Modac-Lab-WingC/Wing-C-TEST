import type { components } from '@/shared/types/task-api.gen';

type CareerLevelOut = components['schemas']['CareerLevelOut'];

export type CareerLevel = NonNullable<CareerLevelOut['career_level']>;
export type CareerLevelSource = NonNullable<CareerLevelOut['career_level_source']>;

export interface CareerLevelInfo {
  readonly career_level?: CareerLevel | null;
  readonly career_level_source?: CareerLevelSource | null;
}

export type CareerFilter = 'all' | CareerLevel | 'unset';

export const CAREER_LEVELS: readonly CareerLevel[] = ['신입', '경력'];
