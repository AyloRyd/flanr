import { describe, expect, it } from 'vitest';
import {
  addMonths,
  monthCount,
  monthsPeriod,
  periodFromSearch,
  periodSearch,
  stepPeriod,
  yearPeriod,
} from './stats-period';

describe('period of the statistics page (FR-STAT-007)', () => {
  it('reads whole years, whole months and days from the query string', () => {
    expect(periodFromSearch({ from: '2024', to: '2026' })).toEqual({
      from: '2024-01-01',
      to: '2026-12-31',
    });
    expect(periodFromSearch({ from: '2026-02', to: '2026-02' })).toEqual({
      from: '2026-02-01',
      to: '2026-02-28',
    });
    expect(periodFromSearch({ from: '2026-03-14', to: '2026-03-20' })).toEqual({
      from: '2026-03-14',
      to: '2026-03-20',
    });
  });

  it('is all time without a period, or with one that is not a period', () => {
    expect(periodFromSearch({})).toBeNull();
    expect(periodFromSearch({ from: '2026' })).toBeNull();
    expect(periodFromSearch({ from: '2026-05', to: '2026-04' })).toBeNull();
    expect(periodFromSearch({ from: '2026-13', to: '2026-14' })).toBeNull();
  });

  it('writes a period in its shortest form', () => {
    expect(periodSearch(null)).toBe('');
    expect(periodSearch(yearPeriod(2026))).toBe('?from=2026&to=2026');
    expect(periodSearch(monthsPeriod('2025-11', '2026-02'))).toBe('?from=2025-11&to=2026-02');
    expect(periodSearch({ from: '2026-03-14', to: '2026-03-20' })).toBe(
      '?from=2026-03-14&to=2026-03-20',
    );
  });

  it('counts and adds months across years', () => {
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2025-11', 14)).toBe('2027-01');
    expect(monthCount('2024-01', '2026-12')).toBe(36);
  });

  it('steps by the length of the period: a month, a year, three years or any months', () => {
    expect(stepPeriod(monthsPeriod('2026-03', '2026-03'), -1)).toEqual(
      monthsPeriod('2026-02', '2026-02'),
    );
    expect(stepPeriod(yearPeriod(2026), -1)).toEqual(yearPeriod(2025));
    expect(stepPeriod(monthsPeriod('2024-01', '2026-12'), -1)).toEqual(
      monthsPeriod('2021-01', '2023-12'),
    );
    expect(stepPeriod(monthsPeriod('2025-11', '2026-02'), 1)).toEqual(
      monthsPeriod('2026-03', '2026-06'),
    );
  });

  it('steps a period of days by its number of days', () => {
    expect(stepPeriod({ from: '2026-02-26', to: '2026-03-04' }, 1)).toEqual({
      from: '2026-03-05',
      to: '2026-03-11',
    });
  });
});
