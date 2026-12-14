import type { StatsCity, StatsCountry } from '@flanr/shared';
import type { ColumnSort } from './table-sort';

/**
 * The table of a period's cities on the statistics page (FR-STAT-007): every city at once, to
 * be searched, filtered and sorted in the browser.
 */

/** A city of the table, with the name of its country. */
export interface CityRow extends StatsCity {
  countryName: string;
}

export type CityColumn = 'country' | 'region' | 'city' | 'population' | 'visits' | 'rating';

/** An order chosen by a column; null for the default order. */
export type CitySort = ColumnSort<CityColumn>;

/** Which cities to show by what the user did there. */
export type CityKind = 'all' | 'livedIn' | 'new' | 'again' | 'once';

/** Which cities to show by the user's rating; the number is the lowest rating shown. */
export type CityRating = 'any' | 'rated' | 'unrated' | 'from9' | 'from8' | 'from7' | 'below7';

export interface CityFilters {
  /** Words that the city's names, region or country contain, without case and accents. */
  query: string;
  /** A country code. */
  country: string | null;
  /** A region of the chosen country, by its name. */
  region: string | null;
  kind: CityKind;
  rating: CityRating;
}

export const noCityFilters: CityFilters = {
  query: '',
  country: null,
  region: null,
  kind: 'all',
  rating: 'any',
};

/** Whether a column sorts the largest first when it is chosen: numbers do, names do not. */
export const descendingFirst: Record<CityColumn, boolean> = {
  country: false,
  region: false,
  city: false,
  population: true,
  visits: true,
  rating: true,
};

export function cityRows(cities: StatsCity[], countries: StatsCountry[]): CityRow[] {
  const names = new Map(countries.map((country) => [country.code, country.name]));
  return cities.map((city) => ({
    ...city,
    countryName: names.get(city.countryCode) ?? city.countryCode,
  }));
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

const byNumber = (a: number, b: number) => a - b;

/** Compares two values of which either may be missing; a missing one is last in both directions. */
function compareMissingLast<T>(
  a: T | null,
  b: T | null,
  compare: (a: T, b: T) => number,
  descending: boolean,
): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  return descending ? compare(b, a) : compare(a, b);
}

/** Lived in stands above any number of visits (BR-016), as in the owner's own table. */
function compareVisits(a: CityRow, b: CityRow): number {
  return Number(a.livedIn) - Number(b.livedIn) || a.visits - b.visits;
}

/**
 * The default order: countries from A to Z, and in each country the lived-in cities first, then
 * the most visited, then the largest.
 */
export function compareDefault(a: CityRow, b: CityRow): number {
  return (
    collator.compare(a.countryName, b.countryName) ||
    compareVisits(b, a) ||
    compareMissingLast(a.population, b.population, byNumber, true) ||
    collator.compare(a.name, b.name)
  );
}

function compareColumn(a: CityRow, b: CityRow, { column, descending }: CitySort): number {
  switch (column) {
    case 'country':
      return compareMissingLast(a.countryName, b.countryName, collator.compare, descending);
    case 'region':
      return compareMissingLast(a.regionName, b.regionName, collator.compare, descending);
    case 'city':
      return compareMissingLast(a.name, b.name, collator.compare, descending);
    case 'population':
      return compareMissingLast(a.population, b.population, byNumber, descending);
    case 'visits':
      return descending ? compareVisits(b, a) : compareVisits(a, b);
    case 'rating':
      return compareMissingLast(a.rating, b.rating, byNumber, descending);
  }
}

/** The rows in the chosen order; rows equal in the chosen column keep the default order. */
export function sortCities(rows: readonly CityRow[], sort: CitySort | null): CityRow[] {
  return [...rows].sort((a, b) => (sort ? compareColumn(a, b, sort) : 0) || compareDefault(a, b));
}

/** Text as the search compares it, without case and accents: "Liège" is found by "liege". */
export function searchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function matchesKind(row: CityRow, kind: CityKind): boolean {
  switch (kind) {
    case 'all':
      return true;
    case 'livedIn':
      return row.livedIn;
    case 'new':
      return row.isNew;
    case 'again':
      return row.visits > 1;
    case 'once':
      return row.visits === 1;
  }
}

function matchesRating(rating: number | null, filter: CityRating): boolean {
  switch (filter) {
    case 'any':
      return true;
    case 'rated':
      return rating !== null;
    case 'unrated':
      return rating === null;
    case 'from9':
      return rating !== null && rating >= 9;
    case 'from8':
      return rating !== null && rating >= 8;
    case 'from7':
      return rating !== null && rating >= 7;
    case 'below7':
      return rating !== null && rating < 7;
  }
}

/** The rows that every filter lets through; every word of the search must be found. */
export function filterCities(rows: readonly CityRow[], filters: CityFilters): CityRow[] {
  const words = searchText(filters.query).split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    if (filters.country !== null && row.countryCode !== filters.country) return false;
    if (filters.region !== null && row.regionName !== filters.region) return false;
    if (!matchesKind(row, filters.kind) || !matchesRating(row.rating, filters.rating)) {
      return false;
    }
    if (words.length === 0) return true;
    const text = searchText([row.name, row.nameEn, row.regionName, row.countryName].join(' '));
    return words.every((word) => text.includes(word));
  });
}

/** The kinds to offer: lived-in and new cities only where some row has them. */
export function cityKinds(rows: readonly CityRow[]): CityKind[] {
  return [
    'all',
    ...(rows.some((row) => row.livedIn) ? (['livedIn'] as const) : []),
    ...(rows.some((row) => row.isNew) ? (['new'] as const) : []),
    'again',
    'once',
  ];
}

/**
 * The filters without a country, region or kind that no row has: one chosen in another period,
 * or a country linked to that the period does not have.
 */
export function presentFilters(rows: readonly CityRow[], filters: CityFilters): CityFilters {
  const kind = cityKinds(rows).includes(filters.kind) ? filters.kind : 'all';
  const country =
    filters.country !== null && rows.some((row) => row.countryCode === filters.country)
      ? filters.country
      : null;
  const region =
    country !== null &&
    filters.region !== null &&
    rows.some((row) => row.countryCode === country && row.regionName === filters.region)
      ? filters.region
      : null;
  return country === filters.country && region === filters.region && kind === filters.kind
    ? filters
    : { ...filters, country, region, kind };
}

/** Choices of a filter with how many rows each has, from A to Z. */
export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

export function countryOptions(rows: readonly CityRow[]): FilterOption[] {
  return options(rows.map((row) => [row.countryCode, row.countryName]));
}

/** The regions of a country's rows; countries without regions have none. */
export function regionOptions(rows: readonly CityRow[], country: string): FilterOption[] {
  return options(
    rows.flatMap((row) =>
      row.countryCode === country && row.regionName !== null
        ? [[row.regionName, row.regionName] as const]
        : [],
    ),
  );
}

function options(pairs: Iterable<readonly [string, string]>): FilterOption[] {
  const found = new Map<string, FilterOption>();
  for (const [value, label] of pairs) {
    const option = found.get(value) ?? { value, label, count: 0 };
    option.count += 1;
    found.set(value, option);
  }
  return [...found.values()].sort((a, b) => collator.compare(a.label, b.label));
}
