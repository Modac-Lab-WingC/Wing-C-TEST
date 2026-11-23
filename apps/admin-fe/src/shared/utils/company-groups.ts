const UNKNOWN_COMPANY_KEY = '';
const UNKNOWN_COMPANY_LABEL = '회사 정보 없음';

export interface CompanyFields {
  company_id?: string | null;
  company?: string | null;
  company_known?: boolean | null;
}

export interface CompanyGroup<T> {
  key: string;
  company: string;
  known: boolean | null;
  items: T[];
}

function newGroup<T>(key: string, fields: CompanyFields): CompanyGroup<T> {
  return { key, company: fields.company ?? UNKNOWN_COMPANY_LABEL, known: fields.company_known ?? null, items: [] };
}

function addItem<T>(group: CompanyGroup<T>, item: T, fields: CompanyFields): CompanyGroup<T> {
  const promote = fields.company_known === true && group.known !== true;
  return {
    ...group,
    company: promote ? (fields.company ?? group.company) : group.company,
    known: promote ? true : group.known,
    items: [...group.items, item],
  };
}

export function groupByCompany<T>(items: readonly T[], fieldsOf: (item: T) => CompanyFields): Array<CompanyGroup<T>> {
  const groups = new Map<string, CompanyGroup<T>>();
  for (const item of items) {
    const fields = fieldsOf(item);
    const key = fields.company_id ?? UNKNOWN_COMPANY_KEY;
    groups.set(key, addItem(groups.get(key) ?? newGroup<T>(key, fields), item, fields));
  }
  const ordered = [...groups.values()];
  return [
    ...ordered.filter((group) => group.key !== UNKNOWN_COMPANY_KEY),
    ...ordered.filter((group) => group.key === UNKNOWN_COMPANY_KEY),
  ];
}

export const ALL_COMPANIES = 'all';
const UNKNOWN_COMPANY_VALUE = 'unknown';

export function companyFilterValue(companyId: string | null | undefined): string {
  const key = companyId ?? UNKNOWN_COMPANY_KEY;
  return key === UNKNOWN_COMPANY_KEY ? UNKNOWN_COMPANY_VALUE : key;
}

export function matchesCompany(fields: CompanyFields, value: string): boolean {
  return value === ALL_COMPANIES || companyFilterValue(fields.company_id) === value;
}
