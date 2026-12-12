import { describe, expect, it } from 'vitest';
import { periodFromSearchParams, periodHref, presetOf, presetPeriod } from './statistics-period';

const today = '2026-12-11';

describe('presetPeriod (FR-STAT-007)', () => {
  it('gives the days of each ready period', () => {
    expect(presetPeriod('all', today)).toEqual({});
    expect(presetPeriod('month', today)).toEqual({ from: '2026-12-01' });
    expect(presetPeriod('year', today)).toEqual({ from: '2026-01-01' });
    expect(presetPeriod('lastYear', today)).toEqual({ from: '2025-01-01', to: '2025-12-31' });
    expect(presetPeriod('threeYears', today)).toEqual({ from: '2024-01-01' });
  });
});

describe('presetOf', () => {
  it('recognises a ready period and nothing else', () => {
    expect(presetOf({}, today)).toBe('all');
    expect(presetOf({ from: '2025-01-01', to: '2025-12-31' }, today)).toBe('lastYear');
    expect(presetOf({ from: '2025-03-01', to: '2025-12-31' }, today)).toBeNull();
  });
});

describe('periodFromSearchParams', () => {
  it('reads a valid period and falls back to all time otherwise', () => {
    expect(periodFromSearchParams({ from: '2025-01-01', to: '2025-06-30' })).toEqual({
      from: '2025-01-01',
      to: '2025-06-30',
    });
    expect(periodFromSearchParams({ from: '2025-06-30', to: '2025-01-01' })).toEqual({});
    expect(periodFromSearchParams({ from: 'yesterday' })).toEqual({});
    expect(periodFromSearchParams({ from: ['2025-01-01', '2025-02-01'] })).toEqual({});
  });
});

describe('periodHref', () => {
  it('puts the period into the address, and nothing for all time', () => {
    expect(periodHref('/users/ada/statistics', {})).toBe('/users/ada/statistics');
    expect(periodHref('/users/ada/statistics', { from: '2025-01-01' })).toBe(
      '/users/ada/statistics?from=2025-01-01',
    );
  });
});
