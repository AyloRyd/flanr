import type { UserStats } from '@flanr/shared';

/** A day of the journal with one entry per visit, so a city visited twice is in it twice. */
export interface JournalDay {
  date: string;
  cityIds: number[];
}

/**
 * A month of the journal (FR-STAT-007), or a year for the visits that have only a year. Its days
 * run oldest first; `sometime` holds the visits with only the month or the year.
 */
export interface JournalEntry {
  /** YYYY-MM for a month, YYYY for the visits of a year that have only the year. */
  key: string;
  days: JournalDay[];
  sometime: number[];
}

/**
 * The dated visits of a period month by month, newest first. The visits with only a year come
 * after the months of their year, since they may lie in any of them.
 */
export function journalEntries(
  stats: Pick<UserStats, 'days' | 'months' | 'years'>,
): JournalEntry[] {
  const entries = new Map<string, JournalEntry>();
  const entry = (key: string) => {
    let found = entries.get(key);
    if (!found) entries.set(key, (found = { key, days: [], sometime: [] }));
    return found;
  };
  for (const day of stats.days) entry(day.date.slice(0, 7)).days.push(day);
  for (const month of stats.months) entry(month.month).sometime.push(...month.cityIds);
  for (const year of stats.years) entry(String(year.year)).sometime.push(...year.cityIds);
  // "2026" sorts before "2026-01", so in reverse it comes after every month of 2026.
  return [...entries.values()].sort((a, b) => b.key.localeCompare(a.key));
}

/** The number of visits in an entry. */
export function entryVisits(entry: JournalEntry): number {
  return entry.days.reduce((sum, day) => sum + day.cityIds.length, entry.sometime.length);
}
