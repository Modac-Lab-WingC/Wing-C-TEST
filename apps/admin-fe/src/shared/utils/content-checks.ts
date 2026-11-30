const INCIDENT_CHECK_HEAD = '사례 점검: ';
const MATERIAL_CHECK_HEAD = '재료 점검: ';

export interface ContentCheckGroups {
  incident: string[];
  material: string[];
  others: string[];
}

export function withoutCheckHead(flag: string): string {
  if (flag.startsWith(INCIDENT_CHECK_HEAD)) {
    return flag.slice(INCIDENT_CHECK_HEAD.length);
  }
  return flag.startsWith(MATERIAL_CHECK_HEAD) ? flag.slice(MATERIAL_CHECK_HEAD.length) : flag;
}

export function isContentCheck(flag: string): boolean {
  return flag.startsWith(INCIDENT_CHECK_HEAD) || flag.startsWith(MATERIAL_CHECK_HEAD);
}

export function groupContentChecks(flags: readonly string[]): ContentCheckGroups {
  return {
    incident: flags.filter((flag) => flag.startsWith(INCIDENT_CHECK_HEAD)).map(withoutCheckHead),
    material: flags.filter((flag) => flag.startsWith(MATERIAL_CHECK_HEAD)).map(withoutCheckHead),
    others: flags.filter((flag) => !isContentCheck(flag)),
  };
}
