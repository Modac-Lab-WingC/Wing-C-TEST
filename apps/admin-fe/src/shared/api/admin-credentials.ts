const STORAGE_KEY = 'wing.taskApi.credentials';

export interface AdminCredentials {
  username: string;
  password: string;
}

let memoryCredentials: AdminCredentials | null = null;
const listeners = new Set<() => void>();

function readStored(): AdminCredentials | null {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const { username, password } = parsed as Partial<AdminCredentials>;
    return typeof username === 'string' && typeof password === 'string' ? { username, password } : null;
  } catch {
    return null;
  }
}

function writeStored(credentials: AdminCredentials | null): void {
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

function setCredentials(credentials: AdminCredentials | null): void {
  memoryCredentials = credentials;
  writeStored(credentials);
  listeners.forEach((listener) => {
    listener();
  });
}

export function loadAdminCredentials(): AdminCredentials | null {
  memoryCredentials ??= readStored();
  return memoryCredentials;
}

export function saveAdminCredentials(credentials: AdminCredentials): void {
  setCredentials(credentials);
}

export function clearAdminCredentials(): void {
  setCredentials(null);
}

export function discardAdminCredentials(rejected: AdminCredentials): void {
  if (loadAdminCredentials() === rejected) {
    setCredentials(null);
  }
}

export function subscribeAdminCredentials(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function basicAuthorization({ username, password }: AdminCredentials): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return `Basic ${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))}`;
}
