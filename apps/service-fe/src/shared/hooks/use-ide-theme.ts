import { useCallback, useSyncExternalStore } from 'react';

export type IdeTheme = 'dark' | 'light';

const STORAGE_KEY = 'wing.ide-theme';
const DEFAULT_THEME: IdeTheme = 'dark';
const listeners = new Set<() => void>();

function readStoredTheme(): IdeTheme {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

let currentTheme: IdeTheme = readStoredTheme();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): IdeTheme {
  return currentTheme;
}

function persistTheme(theme: IdeTheme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
}

function setIdeTheme(theme: IdeTheme): void {
  currentTheme = theme;
  persistTheme(theme);
  listeners.forEach((listener) => {
    listener();
  });
}

export interface IdeThemeState {
  theme: IdeTheme;
  toggle: () => void;
}

export function useIdeTheme(): IdeThemeState {
  const theme = useSyncExternalStore(subscribe, getSnapshot);
  const toggle = useCallback(() => {
    setIdeTheme(getSnapshot() === 'dark' ? 'light' : 'dark');
  }, []);
  return { theme, toggle };
}
