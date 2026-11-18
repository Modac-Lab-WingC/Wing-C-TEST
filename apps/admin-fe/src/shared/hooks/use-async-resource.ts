import { useEffect, useRef, useState } from 'react';

export interface AsyncResource<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

interface Loaded<T> {
  key: string;
  data: T | null;
  error: string | null;
}

const FALLBACK_ERROR = '불러오지 못했습니다.';

export function useAsyncResource<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>): AsyncResource<T> {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    if (key === null) {
      return undefined;
    }
    const controller = new AbortController();
    loadRef.current(controller.signal).then(
      (data) => {
        setLoaded({ key, data, error: null });
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setLoaded({ key, data: null, error: reason instanceof Error ? reason.message : FALLBACK_ERROR });
        }
      },
    );
    return () => {
      controller.abort();
    };
  }, [key]);

  const current = loaded?.key === key ? loaded : null;
  return { data: current?.data ?? null, error: current?.error ?? null, loading: key !== null && current === null };
}
