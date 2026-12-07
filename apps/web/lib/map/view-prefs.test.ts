import { describe, expect, it } from 'vitest';
import { defaultMapPrefs, readMapPrefs } from './view-prefs.ts';

describe('remembered map preferences (FR-MAP-008, FR-MAP-002)', () => {
  it('reads what the user chose', () => {
    const stored = JSON.stringify({
      mode: 'population',
      visited: false,
      planned: true,
      values: true,
      smallMarkers: true,
      boundaries: true,
      legend: false,
      baseStyle: 'satellite',
      projection: 'mercator',
    });

    expect(readMapPrefs(stored)).toEqual({
      ...defaultMapPrefs,
      mode: 'population',
      visited: false,
      planned: true,
      values: true,
      smallMarkers: true,
      boundaries: true,
      legend: false,
      baseStyle: 'satellite',
      projection: 'mercator',
    });
  });

  it('shows the visited cities and the legend unless the user hid them', () => {
    expect(defaultMapPrefs.visited).toBe(true);
    expect(defaultMapPrefs.legend).toBe(true);
  });

  it('keeps the defaults for nothing stored, a broken value or unknown values', () => {
    expect(readMapPrefs(null)).toEqual(defaultMapPrefs);
    expect(readMapPrefs('{not json')).toEqual(defaultMapPrefs);
    expect(
      readMapPrefs(JSON.stringify({ mode: 'heat', visited: 'yes', projection: 'cone' })),
    ).toEqual(defaultMapPrefs);
  });
});
