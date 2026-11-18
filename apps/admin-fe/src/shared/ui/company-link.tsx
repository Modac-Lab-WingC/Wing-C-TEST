import { Link } from '@tanstack/react-router';

export function CompanyLink({ companyId, name }: { companyId: string; name: string }) {
  if (companyId === '') {
    return <span className="font-semibold">{name}</span>;
  }
  return (
    <Link
      to="/companies/$companyId"
      params={{ companyId }}
      className="font-semibold underline-offset-4 hover:underline"
    >
      {name}
    </Link>
  );
}
