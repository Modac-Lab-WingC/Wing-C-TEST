import { useEffect, useState } from 'react';

import { searchCompanyPostings, searchPostings } from '@/features/spec/api/postings';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

const SEARCH_DELAY_MS = 250;

export function usePostingSearch(active: boolean, company?: string) {
  const [query, setQuery] = useState('');
  const [pilotOnly, setPilotOnly] = useState(false);
  const [settledQuery, setSettledQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledQuery(query);
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  const key = active ? `${company ?? ''}|${settledQuery.trim()}|${String(pilotOnly)}` : null;
  const hits = useAsyncResource(key, (signal) =>
    company === undefined
      ? searchPostings(settledQuery, pilotOnly, signal)
      : searchCompanyPostings(company, settledQuery, signal),
  );
  return { query, setQuery, pilotOnly, setPilotOnly, hits };
}
