const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

export function formatShortDuration(ms: number): string {
  const seconds = Math.round(ms / MS_PER_SECOND);
  return seconds < SECONDS_PER_MINUTE
    ? `${String(seconds)}초`
    : `${String(Math.floor(seconds / SECONDS_PER_MINUTE))}분 ${String(seconds % SECONDS_PER_MINUTE)}초`;
}
