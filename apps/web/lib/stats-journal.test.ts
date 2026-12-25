import { describe, expect, it } from 'vitest';
import { entryVisits, journalEntries } from './stats-journal.ts';

describe('journal of the statistics page (FR-STAT-007)', () => {
  it('lists the months newest first, with their days oldest first', () => {
    const entries = journalEntries({
      days: [
        { date: '2026-04-30', cityIds: [1] },
        { date: '2026-05-02', cityIds: [2, 3] },
        { date: '2026-05-20', cityIds: [2] },
      ],
      months: [],
      years: [],
    });
    expect(entries.map((entry) => entry.key)).toEqual(['2026-05', '2026-04']);
    expect(entries[0]?.days.map((day) => day.date)).toEqual(['2026-05-02', '2026-05-20']);
    expect(entries[0] && entryVisits(entries[0])).toBe(3);
  });

  it('puts the visits with only a month in their month, and those with only a year after the year', () => {
    const entries = journalEntries({
      days: [{ date: '2026-01-10', cityIds: [1] }],
      months: [
        { month: '2026-01', cityIds: [2] },
        { month: '2025-12', cityIds: [3, 3] },
      ],
      years: [{ year: 2026, cityIds: [4] }],
    });
    expect(entries.map((entry) => entry.key)).toEqual(['2026-01', '2026', '2025-12']);
    expect(entries[0]?.sometime).toEqual([2]);
    expect(entries[1]).toEqual({ key: '2026', days: [], sometime: [4] });
    expect(entries[2] && entryVisits(entries[2])).toBe(2);
  });
});
