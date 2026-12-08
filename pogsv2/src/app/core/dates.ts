/** Date helpers that work in local calendar days, keyed as `YYYY-MM-DD`. */

const pad = (n: number) => String(n).padStart(2, '0');

export const toKey = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const isDateKey = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  toKey(fromKey(value)) === value;

export const todayKey = (): string => toKey(new Date());

export const addDays = (key: string, days: number): string => {
  const d = fromKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
};

export interface MonthRef {
  year: number;
  month: number; // 0-11
}

export interface GridDay {
  key: string;
  day: number;
  inMonth: boolean;
}

/** Six full weeks (Sunday first) covering the given month. */
export function monthGrid({ year, month }: MonthRef): GridDay[] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { key: toKey(d), day: d.getDate(), inMonth: d.getMonth() === month };
  });
}

export const shiftMonth = ({ year, month }: MonthRef, delta: number): MonthRef => {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};

/** "Today", "Tomorrow", "Yesterday", or e.g. "Tue, Dec 8". */
export function friendlyDate(key: string, today = todayKey()): string {
  if (key === today) return 'Today';
  if (key === addDays(today, 1)) return 'Tomorrow';
  if (key === addDays(today, -1)) return 'Yesterday';
  const d = fromKey(key);
  const sameYear = d.getFullYear() === fromKey(today).getFullYear();
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}
