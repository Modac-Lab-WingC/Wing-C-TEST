import { useCallback, useState } from 'react';

export interface EditorTabs {
  tabs: string[];
  activePath: string | null;
  focus: (paths: string[]) => void;
  close: (path: string) => void;
  closeWhere: (matches: (path: string) => boolean) => void;
}

export function useEditorTabs(): EditorTabs {
  const [tabs, setTabs] = useState<string[]>([]);
  const [activePath, setActivePath] = useState<string | null>(null);

  const focus = useCallback((paths: string[]) => {
    const last = paths.at(-1);
    if (last === undefined) {
      return;
    }
    setTabs((prev) => [...new Set([...prev, ...paths])]);
    setActivePath(last);
  }, []);

  const close = useCallback(
    (path: string) => {
      const next = tabs.filter((item) => item !== path);
      setTabs(next);
      if (activePath === path) {
        setActivePath(next.at(-1) ?? null);
      }
    },
    [tabs, activePath],
  );

  const closeWhere = useCallback(
    (matches: (path: string) => boolean) => {
      const next = tabs.filter((item) => !matches(item));
      setTabs(next);
      if (activePath !== null && matches(activePath)) {
        setActivePath(next.at(-1) ?? null);
      }
    },
    [tabs, activePath],
  );

  return { tabs, activePath, focus, close, closeWhere };
}
