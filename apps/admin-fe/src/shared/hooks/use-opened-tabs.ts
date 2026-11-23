import { useState } from 'react';

export function useOpenedTabs<T extends string>(current: T): (tab: T) => boolean {
  const [opened, setOpened] = useState<ReadonlySet<T>>(() => new Set([current]));
  if (!opened.has(current)) {
    setOpened(new Set([...opened, current]));
  }
  return (tab) => tab === current || opened.has(tab);
}
