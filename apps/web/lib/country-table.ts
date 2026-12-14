import type { StatsCity, StatsCountry } from '@flanr/shared';
import type { ColumnSort } from './table-sort';

/** A country of the statistics with what its cities add up to (FR-STAT-002, FR-STAT-007). */
export interface CountryRow extends StatsCountry {
  /** First-level regions with a city of the user; countries without regions have none. */
  regions: number;
  livedIn: number;
  /** The mean of the user's ratings of its cities to one decimal, as the page's average is. */
  rating: number | null;
}

export type CountryColumn = 'country' | 'cities' | 'visits' | 'regions' | 'livedIn' | 'rating';

/** An order chosen by a column; null for the order of the statistics, the most visited first. */
export type CountrySort = ColumnSort<CountryColumn>;

/** Whether a column sorts the largest first when it is chosen: numbers do, names do not. */
export const countryDescendingFirst: Record<CountryColumn, boolean> = {
  country: false,
  cities: true,
  visits: true,
  regions: true,
  livedIn: true,
  rating: true,
};

export function countryRows(countries: StatsCountry[], cities: StatsCity[]): CountryRow[] {
  return countries.map((country) => {
    const own = cities.filter((city) => city.countryCode === country.code);
    const ratings = own.flatMap((city) => (city.rating === null ? [] : [city.rating]));
    return {
      ...country,
      regions: new Set(own.flatMap((city) => (city.regionName ? [city.regionName] : []))).size,
      livedIn: own.filter((city) => city.livedIn).length,
      rating: ratings.length > 0 ? roundToTenth(mean(ratings)) : null,
    };
  });
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const roundToTenth = (value: number) => Math.round(value * 10) / 10;

const collator = new Intl.Collator('en', { sensitivity: 'base' });

function compareColumn(a: CountryRow, b: CountryRow, { column, descending }: CountrySort): number {
  const sign = descending ? -1 : 1;
  switch (column) {
    case 'country':
      return sign * collator.compare(a.name, b.name);
    case 'rating':
      // Countries without a rating are last in both directions.
      if (a.rating === null || b.rating === null) {
        return a.rating === b.rating ? 0 : a.rating === null ? 1 : -1;
      }
      return sign * (a.rating - b.rating);
    default:
      return sign * (a[column] - b[column]);
  }
}

/** The rows in the chosen order; rows equal in it keep the order of the statistics. */
export function sortCountries(rows: readonly CountryRow[], sort: CountrySort | null): CountryRow[] {
  const position = new Map(rows.map((row, index) => [row.code, index]));
  const original = (row: CountryRow) => position.get(row.code) ?? 0;
  return [...rows].sort(
    (a, b) => (sort ? compareColumn(a, b, sort) : 0) || original(a) - original(b),
  );
}
