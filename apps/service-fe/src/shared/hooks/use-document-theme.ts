import { useEffect } from 'react';

export function useDocumentTheme(classNames: readonly string[]): void {
  const key = classNames.join(' ');
  useEffect(() => {
    const names = key.split(' ').filter((name) => name !== '');
    const root = document.documentElement;
    root.classList.add(...names);
    return () => {
      root.classList.remove(...names);
    };
  }, [key]);
}
