export type CompanyTab = 'runs' | 'builds' | 'incidents' | 'interviews';

export type CrumbLink =
  | { label: string; to: '/candidates' | '/companies' | '/specs' | '/builds' }
  | { label: string; to: '/companies/$companyId'; companyId: string; tab?: CompanyTab };

export type Crumb = CrumbLink | { label: string; to?: undefined };

export type BreadcrumbOf = (params: Record<string, string>) => Crumb[];
