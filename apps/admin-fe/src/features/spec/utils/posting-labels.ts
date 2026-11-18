const LABELS_KEY = 'wing.taskApi.postingLabels';
const MAX_LABELS = 200;

function readLabels(): Record<string, string> {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(LABELS_KEY) ?? 'null');
    return typeof stored === 'object' && stored !== null ? (stored as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function rememberPostingLabel(postingId: string, label: string): void {
  if (postingId === '' || label === '') {
    return;
  }
  const entries = Object.entries({ ...readLabels(), [postingId]: label });
  try {
    window.localStorage.setItem(LABELS_KEY, JSON.stringify(Object.fromEntries(entries.slice(-MAX_LABELS))));
  } catch {
    return;
  }
}

export function knownPostingLabel(postingId: string): string | null {
  return readLabels()[postingId] ?? null;
}

export function postingLabelOf(postingId: string): string {
  return knownPostingLabel(postingId) ?? postingId;
}
