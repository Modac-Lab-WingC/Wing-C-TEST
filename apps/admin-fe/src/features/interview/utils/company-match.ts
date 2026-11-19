const LEGAL_FORMS = /\(주\)|㈜|주식회사|\(유\)|유한회사|\s+/g;

export function companyKey(name: string): string {
  return name.replace(LEGAL_FORMS, '').toLowerCase();
}

export function sameCompany(postingCompany: string | null, companyId: string): boolean {
  return postingCompany !== null && companyKey(postingCompany) === companyKey(companyId);
}
