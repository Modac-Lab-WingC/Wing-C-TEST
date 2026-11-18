export const REVIEWER_NAME_KEY = 'wing.taskApi.reviewer';
export const CONFIRMER_NAME_KEY = 'wing.taskApi.confirmedBy';

export function loadRememberedName(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

export function rememberName(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    return;
  }
}
