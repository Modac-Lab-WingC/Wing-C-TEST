import { useState } from 'react';

export const DEFAULT_PAGE_SIZE = 20;

export interface Pagination<T> {
  page: number;
  pageCount: number;
  pageItems: T[];
  firstIndex: number;
  total: number;
  goTo: (page: number) => void;
}

export function usePagination<T>(items: T[], resetKey: string, pageSize = DEFAULT_PAGE_SIZE): Pagination<T> {
  const [state, setState] = useState({ page: 1, resetKey });
  const requestedPage = state.resetKey === resetKey ? state.page : 1;
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const firstIndex = (page - 1) * pageSize;
  return {
    page,
    pageCount,
    pageItems: items.slice(firstIndex, firstIndex + pageSize),
    firstIndex,
    total: items.length,
    goTo: (next) => {
      setState({ page: Math.min(Math.max(1, next), pageCount), resetKey });
    },
  };
}
