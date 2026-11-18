const COMPANY_SEPARATOR = /^[\s/·|:-]+/;

interface PostingNameSource {
  posting_id: string;
  company?: string | null;
  title?: string | null;
  position_name?: string | null;
}

interface PostingKindSource {
  source?: string;
  in_pilot?: boolean;
}

export function postingName(posting: PostingNameSource): string {
  const position = posting.position_name ?? '';
  if (position !== '' && posting.company && position.includes(posting.company)) {
    return position;
  }
  const parts = [posting.company, posting.title ?? position].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(' · ') : posting.posting_id;
}

export function withoutCompany(label: string, company: string | null | undefined): string {
  if (!company || !label.startsWith(company)) {
    return label;
  }
  const rest = label.slice(company.length);
  const stripped = rest.replace(COMPANY_SEPARATOR, '');
  return stripped !== rest && stripped !== '' ? stripped : label;
}

export function postingKindLabel(posting: PostingKindSource): string {
  if (posting.source === 'provisional') {
    return '임시 공고';
  }
  return posting.in_pilot ? '시범 공고' : '온톨로지 공고';
}
