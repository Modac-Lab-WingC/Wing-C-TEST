export function matchesQuery(fields: ReadonlyArray<string | null | undefined>, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return true;
  }
  return fields.some((value) => typeof value === 'string' && value.toLowerCase().includes(needle));
}
