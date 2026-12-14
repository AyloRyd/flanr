import { describe, expect, it } from 'vitest';
import { tabOfPath, tabOfSegments, tabPath, withParam } from './stats-tabs.ts';

describe('tabs of the statistics page (FR-STAT-007)', () => {
  it('finds the tab in the segments after /stats', () => {
    expect(tabOfSegments(undefined)).toBe('overview');
    expect(tabOfSegments([])).toBe('overview');
    expect(tabOfSegments(['cities'])).toBe('cities');
    expect(tabOfSegments(['countries'])).toBe('countries');
    expect(tabOfSegments(['regions'])).toBeNull();
    expect(tabOfSegments(['cities', 'more'])).toBeNull();
  });

  it('finds the tab in a pathname, whatever the username', () => {
    expect(tabOfPath('/users/anna/stats')).toBe('overview');
    expect(tabOfPath('/users/anna/stats/cities')).toBe('cities');
    expect(tabOfPath('/users/cities/stats')).toBe('overview');
    expect(tabOfPath('/users/countries/stats/countries')).toBe('countries');
  });

  it('builds the path of another tab of the same statistics', () => {
    expect(tabPath('/users/anna/stats', 'cities')).toBe('/users/anna/stats/cities');
    expect(tabPath('/users/anna/stats/cities', 'countries')).toBe('/users/anna/stats/countries');
    expect(tabPath('/users/cities/stats/cities', 'overview')).toBe('/users/cities/stats');
  });

  it('adds a parameter to the query of a period or of all time', () => {
    expect(withParam('', 'country', 'DE')).toBe('?country=DE');
    expect(withParam('?from=2026&to=2026', 'country', 'DE')).toBe('?from=2026&to=2026&country=DE');
  });
});
