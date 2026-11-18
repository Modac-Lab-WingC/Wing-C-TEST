import { useEffect, useState } from 'react';

import { searchPostings } from '@/features/spec/api/postings';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

const SEARCH_DELAY_MS = 250;

export function usePostingSearch(active: boolean) {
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

  const key = active ? `${settledQuery.trim()}|${String(pilotOnly)}` : null;
  const hits = useAsyncResource(key, (signal) => searchPostings(settledQuery, pilotOnly, signal));
  return { query, setQuery, pilotOnly, setPilotOnly, hits };
}
