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

export function countSummary<T, K extends string>(
  items: readonly T[],
  keyOf: (item: T) => string,
  order: readonly K[],
  labels: Record<K, string>,
): string {
  return order
    .flatMap((key) => {
      const count = items.filter((item) => keyOf(item) === key).length;
      return count > 0 ? [`${labels[key]} ${String(count)}`] : [];
    })
    .join(' · ');
}
