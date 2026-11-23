import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@wing/ui/components/select';

import {
  ALL_COMPANIES,
  type CompanyFields,
  groupByCompany,
  UNKNOWN_COMPANY_VALUE,
} from '@/shared/utils/company-groups';

interface CompanySelectProps<T extends CompanyFields> {
  items: readonly T[];
  value: string;
  onChange: (value: string) => void;
}

export function CompanySelect<T extends CompanyFields>({ items, value, onChange }: CompanySelectProps<T>) {
  const groups = groupByCompany(items, (item) => item);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="회사" className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_COMPANIES}>모든 회사</SelectItem>
        {groups.map((group) => (
          <SelectItem key={group.key} value={group.key === '' ? UNKNOWN_COMPANY_VALUE : group.key}>
            {group.company}
            <span className="text-muted-foreground tabular-nums">{group.items.length}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
