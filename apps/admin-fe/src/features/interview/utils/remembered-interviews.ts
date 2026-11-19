const STORAGE_KEY = 'wing.interviews';
const MAX_REMEMBERED = 50;

export interface RememberedInterview {
  interviewId: string;
  companyId: string;
  title: string;
  startedAt: string;
}

function isRemembered(value: unknown): value is RememberedInterview {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Partial<RememberedInterview>;
  return typeof item.interviewId === 'string' && typeof item.companyId === 'string';
}

export function loadRememberedInterviews(): RememberedInterview[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isRemembered) : [];
  } catch {
    return [];
  }
}

export function rememberInterview(item: RememberedInterview): void {
  const rest = loadRememberedInterviews().filter((known) => known.interviewId !== item.interviewId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([item, ...rest].slice(0, MAX_REMEMBERED)));
  } catch {
    return;
  }
}

export function forgetInterview(interviewId: string): void {
  const rest = loadRememberedInterviews().filter((known) => known.interviewId !== interviewId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {
    return;
  }
}
