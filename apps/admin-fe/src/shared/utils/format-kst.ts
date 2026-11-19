const KST_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Seoul' });

export function formatKst(iso: string | null | undefined): string {
  return iso ? KST_FORMAT.format(new Date(iso)) : '–';
}
