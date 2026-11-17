const SECTION_BY_UNIT_PREFIX: ReadonlyMap<string, string> = new Map([
  ['req', '요구 사항'],
  ['acc', '공개 수용 기준'],
  ['api', '화면·API 계약'],
  ['env', '입력 환경'],
]);

export function sectionOfProblemUnit(unitId: string): string | null {
  const prefix = /^([a-z]+)-\d+$/.exec(unitId)?.[1] ?? '';
  return SECTION_BY_UNIT_PREFIX.get(prefix) ?? null;
}
