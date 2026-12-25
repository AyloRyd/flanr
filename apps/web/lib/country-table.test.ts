import type { StatsCity, StatsCountry } from '@flanr/shared';
import { describe, expect, it } from 'vitest';
import { countryRows, sortCountries } from './country-table.ts';

// Made-up data, not the owner's travel data.
const country = (code: string, name: string, cities: number, visits: number): StatsCountry => ({
  code,
  name,
  cities,
  visits,
  isNew: false,
});

const city = (cityId: number, countryCode: string, fields: Partial<StatsCity>): StatsCity => ({
  cityId,
  name: `City ${cityId}`,
  nameEn: `City ${cityId}`,
  countryCode,
  regionName: null,
  latitude: 0,
  longitude: 0,
  settlementType: 'town',
  population: null,
  visits: 1,
  livedIn: false,
  isNew: false,
  rating: null,
  ...fields,
});

// In the order of the statistics: the most visited first.
const countries = [country('DE', 'Germany', 3, 20), country('FR', 'France', 2, 6)];
const cities = [
  city(1, 'DE', { regionName: 'North Rhine-Westphalia', rating: 8 }),
  city(2, 'DE', { regionName: 'North Rhine-Westphalia', livedIn: true, rating: 9 }),
  city(3, 'DE', { regionName: 'Berlin', rating: 7 }),
  city(4, 'FR', { regionName: 'Île-de-France' }),
  city(5, 'FR', { regionName: 'Grand Est' }),
];

describe('the country table (FR-STAT-002, FR-STAT-007)', () => {
  it('adds up the regions, lived-in cities and mean rating of each country', () => {
    expect(countryRows(countries, cities)).toEqual([
      expect.objectContaining({ code: 'DE', regions: 2, livedIn: 1, rating: 8 }),
      expect.objectContaining({ code: 'FR', regions: 2, livedIn: 0, rating: null }),
    ]);
  });

  it('rounds the mean rating to one decimal', () => {
    const rows = countryRows(countries, [
      city(1, 'DE', { rating: 8 }),
      city(2, 'DE', { rating: 9 }),
      city(3, 'DE', { rating: 7.5 }),
    ]);
    expect(rows[0]?.rating).toBe(8.2);
  });

  it('keeps the order of the statistics by default and sorts by a chosen column', () => {
    const rows = countryRows(countries, cities);
    const codes = (sorted: typeof rows) => sorted.map((row) => row.code);
    expect(codes(sortCountries(rows, null))).toEqual(['DE', 'FR']);
    expect(codes(sortCountries(rows, { column: 'country', descending: false }))).toEqual([
      'FR',
      'DE',
    ]);
    expect(codes(sortCountries(rows, { column: 'visits', descending: false }))).toEqual([
      'FR',
      'DE',
    ]);
    // Equal numbers of regions keep the order of the statistics.
    expect(codes(sortCountries(rows, { column: 'regions', descending: true }))).toEqual([
      'DE',
      'FR',
    ]);
    // A country without ratings is last, whichever the direction.
    expect(codes(sortCountries(rows, { column: 'rating', descending: false }))).toEqual([
      'DE',
      'FR',
    ]);
  });
});
