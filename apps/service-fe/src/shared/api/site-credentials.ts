const STORAGE_KEY = 'wing.site.credentials';

export interface SiteCredentials {
  username: string;
  password: string;
}

let memoryCredentials: SiteCredentials | null = null;
const listeners = new Set<() => void>();

function readStored(): SiteCredentials | null {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const { username, password } = parsed as Partial<SiteCredentials>;
    return typeof username === 'string' && typeof password === 'string' ? { username, password } : null;
  } catch {
    return null;
  }
}

function writeStored(credentials: SiteCredentials | null): void {
  try {
    if (credentials === null) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
    }
  } catch {
    return;
  }
}

function setCredentials(credentials: SiteCredentials | null): void {
  memoryCredentials = credentials;
  writeStored(credentials);
  listeners.forEach((listener) => {
    listener();
  });
}

export function loadSiteCredentials(): SiteCredentials | null {
  memoryCredentials ??= readStored();
  return memoryCredentials;
}

export function saveSiteCredentials(credentials: SiteCredentials): void {
  setCredentials(credentials);
}

export function discardSiteCredentials(rejected: SiteCredentials): void {
  if (loadSiteCredentials() === rejected) {
    setCredentials(null);
  }
}

export function subscribeSiteCredentials(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function basicAuthorization({ username, password }: SiteCredentials): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return `Basic ${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))}`;
}
