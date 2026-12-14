import { describe, expect, it } from 'vitest';
import { barHeight, historyRuler, monthInPeriod } from './history-ruler.ts';

const history = (
  months: { month: string; visits: number }[],
  years: { year: number; visits: number }[] = [],
) => ({ months, years, undated: 0 });

describe('history ruler of the statistics page (FR-STAT-007)', () => {
  it('runs from the first dated visit to the current month', () => {
    const ruler = historyRuler(
      history([
        { month: '2024-11', visits: 2 },
        { month: '2026-03', visits: 5 },
      ]),
      '2026-05-20',
    );
    expect(ruler.months).toHaveLength(19);
    expect(ruler.months[0]).toEqual({ month: '2024-11', visits: 2 });
    expect(ruler.months.at(-1)).toEqual({ month: '2026-05', visits: 0 });
    expect(ruler.peak).toBe(5);
    expect(ruler.years.map(({ year, start, span }) => [year, start, span])).toEqual([
      [2024, 0, 2],
      [2025, 2, 12],
      [2026, 14, 5],
    ]);
  });

  it('shows at least a year, also without visits', () => {
    const ruler = historyRuler(history([]), '2026-05-20');
    expect(ruler.months.map(({ month }) => month)).toEqual([
      '2025-06',
      '2025-07',
      '2025-08',
      '2025-09',
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
    ]);
    expect(ruler.peak).toBe(1);
  });

  it('puts the whole year of a visit with only a year on it', () => {
    const ruler = historyRuler(
      history([{ month: '2025-06', visits: 1 }], [{ year: 2023, visits: 3 }]),
      '2026-01-10',
    );
    expect(ruler.months[0]?.month).toBe('2023-01');
    expect(ruler.years[0]).toEqual({ year: 2023, start: 0, span: 12, yearOnly: 3 });
    expect(ruler.years[1]?.yearOnly).toBe(0);
  });

  it('names every month of a short history, quarters of a longer one, none of a long one', () => {
    const since = (month: string) => historyRuler(history([{ month, visits: 1 }]), '2026-12-01');
    expect(since('2024-01').monthLabels).toBe('every');
    expect(since('2021-01').monthLabels).toBe('quarters');
    expect(since('2020-12').monthLabels).toBe('none');
  });

  it('gives one visit a visible bar beside many', () => {
    expect(barHeight(0, 40)).toBe(0);
    expect(barHeight(1, 40)).toBe(0.1);
    expect(barHeight(20, 40)).toBe(0.5);
  });

  it('tells whether a month lies wholly, partly or not in a period', () => {
    const may = { from: '2026-05-01', to: '2026-05-31' };
    const days = { from: '2026-05-10', to: '2026-06-30' };
    expect(monthInPeriod('2026-05', null)).toBe('whole');
    expect(monthInPeriod('2026-05', may)).toBe('whole');
    expect(monthInPeriod('2026-04', may)).toBe('none');
    expect(monthInPeriod('2026-05', days)).toBe('part');
    expect(monthInPeriod('2026-06', days)).toBe('whole');
    expect(monthInPeriod('2026-07', days)).toBe('none');
  });
});
