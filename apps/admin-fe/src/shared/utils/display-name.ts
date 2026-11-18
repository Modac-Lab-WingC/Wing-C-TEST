const QUOTED_NAME = /^"(.*)"$/s;

export function displayName(value: string): string {
  const trimmed = value.trim();
  return QUOTED_NAME.exec(trimmed)?.[1]?.trim() ?? trimmed;
}
