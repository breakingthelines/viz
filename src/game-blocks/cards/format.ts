/** "12400" to "12.4K", "1250000" to "1.3M", "86" to "86". */
export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${trim(n / 1000)}K`;
  if (n < 1_000_000) return `${Math.round(n / 1000)}K`;
  return `${trim(n / 1_000_000)}M`;
}

function trim(v: number): string {
  return (Math.round(v * 10) / 10).toString();
}

/** "1 follower", "12.4K followers". */
export function countLabel(n: number, one: string, many: string): string {
  return `${compactCount(n)} ${n === 1 ? one : many}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-09T20:00:00Z" to "9 Dec 2026"; empty for anything else. Fixed to UTC so server and client agree. */
export function publishedLabel(iso: string | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return '';
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ''} ${m[1]}`;
}
