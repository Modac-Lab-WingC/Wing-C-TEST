import type { CareerFilter, CareerLevel, CareerLevelInfo } from '@/shared/types/career-level';

export const CAREER_FILTER_CHOICES = [
  { value: 'all', label: '신입·경력 전체' },
  { value: '신입', label: '신입' },
  { value: '경력', label: '경력' },
  { value: 'unset', label: '미정' },
] as const satisfies ReadonlyArray<{ value: CareerFilter; label: string }>;

export function careerLevelOf(info: CareerLevelInfo): CareerLevel | null {
  return info.career_level ?? null;
}

export function isCareerLevelConfirmed(info: CareerLevelInfo): boolean {
  return info.career_level_source === 'confirmed' && careerLevelOf(info) !== null;
}

export function matchesCareerFilter(info: CareerLevelInfo, filter: CareerFilter): boolean {
  if (filter === 'all') {
    return true;
  }
  const level = careerLevelOf(info);
  return filter === 'unset' ? level === null : level === filter;
}
