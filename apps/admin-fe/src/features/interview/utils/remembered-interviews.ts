const LEGACY_STORAGE_KEY = 'wing.interviews';

export function clearRememberedInterviews(): void {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    return;
  }
}
