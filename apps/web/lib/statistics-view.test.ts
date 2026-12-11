import { describe, expect, it } from 'vitest';
import { busiestDay, flagEmoji, monthsOfVisits } from './statistics-view';

describe('flagEmoji', () => {
  it('builds the flag from the country code', () => {
    expect(flagEmoji('de')).toBe('🇩🇪');
  });
});

describe('monthsOfVisits (FR-STAT-003)', () => {
  it('groups the days by month, newest first, with their visits', () => {
    const months = monthsOfVisits([
      { date: '2026-05-10', cityIds: [1, 2] },
      { date: '2026-07-01', cityIds: [1] },
      { date: '2026-05-20', cityIds: [3] },
    ]);

    expect(months).toEqual([
      { month: '2026-07', days: [{ date: '2026-07-01', cityIds: [1] }], visits: 1 },
      {
        month: '2026-05',
        days: [
          { date: '2026-05-20', cityIds: [3] },
          { date: '2026-05-10', cityIds: [1, 2] },
        ],
        visits: 3,
      },
    ]);
  });
});

describe('busiestDay', () => {
  it('finds the latest day with the most different cities', () => {
    expect(
      busiestDay([
        { date: '2026-05-10', cityIds: [1, 2] },
        { date: '2026-06-10', cityIds: [3, 3, 3] },
        { date: '2026-07-01', cityIds: [4, 5] },
      ]),
    ).toEqual({ date: '2026-07-01', cityIds: [4, 5] });
  });

  it('has none when no day has more than one city', () => {
    expect(busiestDay([{ date: '2026-05-10', cityIds: [1, 1] }])).toBeNull();
  });
});
