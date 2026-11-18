const STORAGE_KEY = 'wing.taskApi.credentials';

export interface TaskApiCredentials {
  username: string;
  password: string;
}

let memoryCredentials: TaskApiCredentials | null = null;

function readStored(): TaskApiCredentials | null {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const { username, password } = parsed as Partial<TaskApiCredentials>;
    return typeof username === 'string' && typeof password === 'string' ? { username, password } : null;
  } catch {
    return null;
  }
}

export function loadTaskApiCredentials(): TaskApiCredentials | null {
  memoryCredentials ??= readStored();
  return memoryCredentials;
}

export function saveTaskApiCredentials(credentials: TaskApiCredentials): void {
  memoryCredentials = credentials;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
  } catch {
    return;
  }
}

export function clearTaskApiCredentials(): void {
  memoryCredentials = null;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
