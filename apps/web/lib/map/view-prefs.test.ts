import { describe, expect, it } from 'vitest';
import { defaultMapPrefs, readMapPrefs } from './view-prefs.ts';

describe('remembered map preferences (FR-MAP-008, FR-MAP-002)', () => {
  it('reads what the user chose', () => {
    const stored = JSON.stringify({
      mode: 'population',
      visited: false,
      planned: true,
      wishlist: true,
      values: true,
      smallMarkers: true,
      boundaries: true,
      legend: false,
      baseStyle: 'satellite',
      projection: 'mercator',
      mapLight: 'dusk',
      mapPalette: 'faded',
    });

    expect(readMapPrefs(stored)).toEqual({
      ...defaultMapPrefs,
      mode: 'population',
      visited: false,
      planned: true,
      wishlist: true,
      values: true,
      smallMarkers: true,
      boundaries: true,
      legend: false,
      baseStyle: 'satellite',
      projection: 'mercator',
      mapLight: 'dusk',
      mapPalette: 'faded',
    });
  });

  it('gives the map the system theme until the user picks one (§6.1)', () => {
    expect(defaultMapPrefs.mapLight).toBe('day');
    expect(defaultMapPrefs.mapPalette).toBe('default');
  });

  it('shows the visited cities and the legend unless the user hid them', () => {
    expect(defaultMapPrefs.visited).toBe(true);
    expect(defaultMapPrefs.legend).toBe(true);
  });

  it('keeps the defaults for nothing stored, a broken value or unknown values', () => {
    expect(readMapPrefs(null)).toEqual(defaultMapPrefs);
    expect(readMapPrefs('{not json')).toEqual(defaultMapPrefs);
    expect(
      readMapPrefs(
        JSON.stringify({
          mode: 'heat',
          visited: 'yes',
          projection: 'cone',
          mapLight: 'noon',
          mapPalette: 'sepia',
        }),
      ),
    ).toEqual(defaultMapPrefs);
  });
});
