import { describe, expect, it } from 'vitest';
import { calendarLayout } from './stats-calendar.ts';

describe('layout of the trip calendar (FR-STAT-003, FR-STAT-007)', () => {
  it('shows a short period as the grids of its months', () => {
    expect(
      calendarLayout({ from: '2026-05-01', to: '2026-05-31' }, '2026-01-01', '2026-12-14'),
    ).toEqual({
      kind: 'months',
      months: ['2026-05'],
    });
    expect(
      calendarLayout({ from: '2026-04-20', to: '2026-06-10' }, '2026-01-01', '2026-12-14'),
    ).toEqual({
      kind: 'months',
      months: ['2026-04', '2026-05', '2026-06'],
    });
  });

  it('shows a longer period as a row of weeks per year, newest first', () => {
    expect(
      calendarLayout({ from: '2025-11-01', to: '2026-02-28' }, '2025-01-01', '2026-12-14'),
    ).toEqual({
      kind: 'years',
      years: [
        { year: 2026, from: '2026-01-01', to: '2026-02-28' },
        { year: 2025, from: '2025-11-01', to: '2025-12-31' },
      ],
    });
  });

  it('shows all time from the year the calendar starts to the end of this year', () => {
    expect(calendarLayout(null, '2025-03-01', '2026-12-14')).toEqual({
      kind: 'years',
      years: [
        { year: 2026, from: '2026-01-01', to: '2026-12-31' },
        { year: 2025, from: '2025-01-01', to: '2025-12-31' },
      ],
    });
  });

  it('leaves out the years before the calendar starts', () => {
    const layout = calendarLayout(
      { from: '2020-01-01', to: '2026-12-31' },
      '2026-03-01',
      '2026-12-14',
    );
    expect(layout).toEqual({
      kind: 'years',
      years: [{ year: 2026, from: '2026-01-01', to: '2026-12-31' }],
    });
  });

  it('has no calendar for a period that ends before the calendar starts', () => {
    expect(
      calendarLayout({ from: '2025-01-01', to: '2025-12-31' }, '2026-03-01', '2026-12-14'),
    ).toBeNull();
  });
});
