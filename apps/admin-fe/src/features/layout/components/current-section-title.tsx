import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@wing/ui/components/breadcrumb';
import { Link, useMatches } from '@tanstack/react-router';
import { Fragment } from 'react';

import type { Crumb, CrumbLink } from '@/shared/types/breadcrumb';

const NOT_FOUND_CRUMBS: Crumb[] = [{ label: '페이지를 찾을 수 없음' }];

function useCrumbs(): Crumb[] {
  const matches = useMatches();
  const leaf = [...matches].reverse().find((match) => match.staticData.breadcrumb !== undefined);
  return leaf?.staticData.breadcrumb?.(leaf.params) ?? NOT_FOUND_CRUMBS;
}

function CrumbAnchor({ crumb }: { crumb: CrumbLink }) {
  if (crumb.to === '/companies/$companyId') {
    return (
      <Link to={crumb.to} params={{ companyId: crumb.companyId }} search={crumb.tab ? { tab: crumb.tab } : {}}>
        {crumb.label}
      </Link>
    );
  }
  return <Link to={crumb.to}>{crumb.label}</Link>;
}

export function CurrentSectionTitle() {
  const crumbs = useCrumbs();
  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, index) => (
          <Fragment key={`${crumb.label}-${String(index)}`}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem className="min-w-0">
              {crumb.to === undefined ? (
                <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild className="truncate">
                  <CrumbAnchor crumb={crumb} />
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
