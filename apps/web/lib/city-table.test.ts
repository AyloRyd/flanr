import type { StatsCity } from '@flanr/shared';
import { describe, expect, it } from 'vitest';
import {
  cityKinds,
  cityRows,
  countryOptions,
  filterCities,
  noCityFilters,
  presentFilters,
  regionOptions,
  sortCities,
  type CityFilters,
  type CityRow,
} from './city-table.ts';

// Made-up rows in the shape of the owner's table: not the owner's travel data.
function city(
  cityId: number,
  name: string,
  countryCode: string,
  fields: Partial<StatsCity> = {},
): StatsCity {
  return {
    cityId,
    name,
    nameEn: name,
    countryCode,
    regionName: null,
    latitude: 0,
    longitude: 0,
    settlementType: 'city',
    population: null,
    visits: 1,
    livedIn: false,
    isNew: false,
    rating: null,
    ...fields,
  };
}

const countries = [
  { code: 'FR', name: 'France', cities: 0, visits: 0, isNew: false },
  { code: 'DE', name: 'Germany', cities: 0, visits: 0, isNew: false },
  { code: 'AT', name: 'Austria', cities: 0, visits: 0, isNew: false },
];

const rows: CityRow[] = cityRows(
  [
    city(1, 'Lyon', 'FR', { population: 500_000, visits: 1, regionName: 'Rhône' }),
    city(2, 'Paris', 'FR', { population: 2_100_000, visits: 5, regionName: 'Île-de-France' }),
    city(3, 'Sceaux', 'FR', { population: 20_000, visits: 2, regionName: 'Île-de-France' }),
    city(4, 'Châtillon', 'FR', { population: 36_000, visits: 2, regionName: 'Île-de-France' }),
    city(5, 'Köln', 'DE', { nameEn: 'Cologne', population: 1_000_000, visits: 18, rating: 8 }),
    city(6, 'Bonn', 'DE', { population: 330_000, visits: 0, livedIn: true, rating: 7 }),
    city(7, 'Wien', 'AT', { nameEn: 'Vienna', population: 2_000_000, rating: 9.5 }),
    city(8, 'Brühl', 'DE', { visits: 1, isNew: true, rating: 6 }),
  ],
  countries,
);

const names = (list: CityRow[]) => list.map((row) => row.name);
const filtered = (filters: Partial<CityFilters>) =>
  names(sortCities(filterCities(rows, { ...noCityFilters, ...filters }), null));

describe('the default order of the city table (FR-STAT-007)', () => {
  it('sorts countries from A, then lived-in cities, the most visits and the most people', () => {
    expect(names(sortCities(rows, null))).toEqual([
      'Wien',
      'Paris',
      'Châtillon',
      'Sceaux',
      'Lyon',
      'Bonn',
      'Köln',
      'Brühl',
    ]);
  });
});

describe('sorting the city table by a column', () => {
  it('sorts by population, the largest first, with unknown populations last', () => {
    const sorted = names(sortCities(rows, { column: 'population', descending: true }));
    expect(sorted.slice(0, 2)).toEqual(['Paris', 'Wien']);
    expect(sorted.at(-1)).toBe('Brühl');
    const ascending = names(sortCities(rows, { column: 'population', descending: false }));
    expect(ascending[0]).toBe('Sceaux');
    expect(ascending.at(-1)).toBe('Brühl');
  });

  it('puts lived-in cities above any number of visits (BR-016)', () => {
    expect(names(sortCities(rows, { column: 'visits', descending: true })).slice(0, 3)).toEqual([
      'Bonn',
      'Köln',
      'Paris',
    ]);
  });

  it('sorts by rating with unrated cities last, and keeps the default order between equals', () => {
    const sorted = names(sortCities(rows, { column: 'rating', descending: true }));
    expect(sorted.slice(0, 4)).toEqual(['Wien', 'Köln', 'Bonn', 'Brühl']);
    // The unrated keep the default order: France's cities by visits.
    expect(sorted.slice(4)).toEqual(['Paris', 'Châtillon', 'Sceaux', 'Lyon']);
  });

  it('sorts names with accents as their letters', () => {
    expect(names(sortCities(rows, { column: 'city', descending: false })).slice(0, 3)).toEqual([
      'Bonn',
      'Brühl',
      'Châtillon',
    ]);
  });
});

describe('searching and filtering the city table', () => {
  it('finds cities by either name, region or country, without case or accents', () => {
    expect(filtered({ query: 'cologne' })).toEqual(['Köln']);
    expect(filtered({ query: 'KOLN' })).toEqual(['Köln']);
    expect(filtered({ query: 'ile de' })).toEqual(['Paris', 'Châtillon', 'Sceaux']);
    expect(filtered({ query: 'austria' })).toEqual(['Wien']);
    expect(filtered({ query: 'france sceaux' })).toEqual(['Sceaux']);
  });

  it('filters by country and region', () => {
    expect(filtered({ country: 'DE' })).toEqual(['Bonn', 'Köln', 'Brühl']);
    expect(filtered({ country: 'FR', region: 'Rhône' })).toEqual(['Lyon']);
  });

  it('filters by what the user did there', () => {
    expect(filtered({ kind: 'livedIn' })).toEqual(['Bonn']);
    expect(filtered({ kind: 'new' })).toEqual(['Brühl']);
    expect(filtered({ kind: 'again' })).toEqual(['Paris', 'Châtillon', 'Sceaux', 'Köln']);
    expect(filtered({ kind: 'once' })).toEqual(['Wien', 'Lyon', 'Brühl']);
  });

  it('filters by rating', () => {
    expect(filtered({ rating: 'from8' })).toEqual(['Wien', 'Köln']);
    expect(filtered({ rating: 'below7' })).toEqual(['Brühl']);
    expect(filtered({ rating: 'unrated' })).toEqual(['Paris', 'Châtillon', 'Sceaux', 'Lyon']);
  });

  it('drops a country or region that no city of the period has', () => {
    const chosen = { ...noCityFilters, country: 'FR', region: 'Rhône' };
    expect(presentFilters(rows, chosen)).toBe(chosen);
    const withoutLyon = rows.filter((row) => row.name !== 'Lyon');
    expect(presentFilters(withoutLyon, chosen)).toEqual({ ...chosen, region: null });
    expect(presentFilters(withoutLyon, { ...chosen, country: 'IT' })).toEqual(noCityFilters);
  });

  it('offers lived-in and new cities only where the period has some (BR-016)', () => {
    expect(cityKinds(rows)).toEqual(['all', 'livedIn', 'new', 'again', 'once']);
    const france = rows.filter((row) => row.countryCode === 'FR');
    expect(cityKinds(france)).toEqual(['all', 'again', 'once']);
    expect(presentFilters(france, { ...noCityFilters, kind: 'livedIn' })).toEqual(noCityFilters);
  });

  it('offers countries and the regions of a country with their numbers of cities', () => {
    expect(countryOptions(rows).map(({ label, count }) => [label, count])).toEqual([
      ['Austria', 1],
      ['France', 4],
      ['Germany', 3],
    ]);
    expect(regionOptions(rows, 'FR').map(({ label, count }) => [label, count])).toEqual([
      ['Île-de-France', 3],
      ['Rhône', 1],
    ]);
    expect(regionOptions(rows, 'DE')).toEqual([]);
  });
});
