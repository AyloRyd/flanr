'use client';

import type { UserStats } from '@flanr/shared';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState, type ReactNode } from 'react';
import { RatingValue } from '@/components/city/rating-value';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import {
  cityKinds,
  cityRows,
  countryOptions,
  descendingFirst,
  filterCities,
  noCityFilters,
  presentFilters,
  regionOptions,
  sortCities,
  type CityColumn,
  type CityFilters,
  type CityKind,
  type CityRating,
  type CityRow,
  type CitySort,
} from '@/lib/city-table';
import { flagEmoji } from '@/lib/flag';
import { nextSort } from '@/lib/table-sort';
import { cn } from '@/lib/utils';
import { LivedBadge, NewBadge } from './badges';
import { PlainHeader, SortHeader } from './sort-header';

const ratings: CityRating[] = ['any', 'rated', 'unrated', 'from9', 'from8', 'from7', 'below7'];

/**
 * Every city of the period in one table, like the owner's own spreadsheet (FR-STAT-007): found
 * by its names, region or country, filtered and sorted by any column. By default the countries
 * run from A to Z, and in each the lived-in cities come first, then the most visited, then the
 * largest. A country's name stands only at its first city while the table is in that order.
 */
export function CityTable({ stats }: { stats: UserStats }) {
  const t = useTranslations('stats.cityTable');
  const rows = useMemo(
    () => cityRows(stats.cities, stats.countries),
    [stats.cities, stats.countries],
  );
  // The country table links to the cities of a country.
  const linkedCountry = useSearchParams().get('country');
  const [chosen, setFilters] = useState<CityFilters>(() => ({
    ...noCityFilters,
    country: linkedCountry,
  }));
  const filters = presentFilters(rows, chosen);
  const [sort, setSort] = useState<CitySort | null>(null);
  const shown = useMemo(() => sortCities(filterCities(rows, filters), sort), [rows, filters, sort]);

  if (rows.length === 0) return <p className="text-muted-foreground">{t('empty')}</p>;
  const filtered = shown.length !== rows.length;
  const changed =
    sort !== null ||
    (Object.keys(filters) as (keyof CityFilters)[]).some(
      (key) => filters[key] !== noCityFilters[key],
    );
  const grouped = sort === null || sort.column === 'country';
  const onSort = (column: CityColumn) =>
    setSort((current) => nextSort(current, column, descendingFirst[column]));

  return (
    <section aria-label={t('caption')} className="flex flex-col gap-5">
      <CityFiltersBar rows={rows} filters={filters} onChange={setFilters}>
        {changed && (
          <Button
            variant="ghost"
            onClick={() => {
              setFilters(noCityFilters);
              setSort(null);
            }}
          >
            {t('reset')}
          </Button>
        )}
      </CityFiltersBar>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {filtered
          ? t('countOf', { shown: shown.length, total: rows.length })
          : t('count', { count: rows.length })}
      </p>
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{t('caption')}</caption>
        <thead>
          <tr>
            <PlainHeader className="w-8 pr-3 text-right sm:w-10">
              <span aria-hidden>#</span>
              <span className="sr-only">{t('columns.order')}</span>
            </PlainHeader>
            {(['country', 'region', 'city', 'population', 'visits', 'rating'] as const).map(
              (column) => (
                <SortHeader
                  key={column}
                  column={column}
                  label={t(`columns.${column}`)}
                  sort={sort}
                  onSort={onSort}
                  numeric={descendingFirst[column]}
                  className={cn('pr-3 last:pr-0 sm:pr-4', columnClass[column])}
                />
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, index) => {
            const first = shown[index - 1]?.countryCode !== row.countryCode;
            return (
              <CityTableRow
                key={row.cityId}
                row={row}
                position={index + 1}
                countryShown={!grouped || first}
                startsGroup={grouped && first && index > 0}
              />
            );
          })}
          {shown.length === 0 && (
            <tr>
              <td colSpan={7} className="py-12 text-center text-muted-foreground">
                {t('none')}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

/** Which columns a narrow screen leaves out; the city's cell then names its region. */
const columnClass: Record<CityColumn, string> = {
  country: 'hidden md:table-cell',
  region: 'hidden md:table-cell',
  city: '',
  population: 'hidden sm:table-cell',
  visits: '',
  rating: 'w-12',
};

interface CityFiltersBarProps {
  rows: CityRow[];
  filters: CityFilters;
  onChange: (filters: CityFilters) => void;
  children: ReactNode;
}

function CityFiltersBar({ rows, filters, onChange, children }: CityFiltersBarProps) {
  const t = useTranslations('stats.cityTable');
  const update = (change: Partial<CityFilters>) => onChange({ ...filters, ...change });
  const countries = useMemo(() => countryOptions(rows), [rows]);
  const regions = filters.country ? regionOptions(rows, filters.country) : [];
  const kinds = cityKinds(rows);

  return (
    // One row that wraps: on a phone the search takes a line, and the filters two in a line.
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative w-full sm:w-72">
        <span className="sr-only">{t('search')}</span>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={filters.query}
          onChange={(event) => update({ query: event.target.value })}
          placeholder={t('search')}
          className="h-9 pl-8"
        />
      </label>
      <FilterSelect
        label={t('country')}
        value={filters.country ?? ''}
        onChange={(value) => update({ country: value || null, region: null })}
      >
        <option value="">{t('allCountries')}</option>
        {countries.map((option) => (
          <option key={option.value} value={option.value}>
            {t('option', { label: option.label, count: option.count })}
          </option>
        ))}
      </FilterSelect>
      {regions.length > 0 && (
        <FilterSelect
          label={t('region')}
          value={filters.region ?? ''}
          onChange={(value) => update({ region: value || null })}
        >
          <option value="">{t('allRegions')}</option>
          {regions.map((option) => (
            <option key={option.value} value={option.value}>
              {t('option', { label: option.label, count: option.count })}
            </option>
          ))}
        </FilterSelect>
      )}
      <FilterSelect
        label={t('kind')}
        value={filters.kind}
        onChange={(value) => update({ kind: value as CityKind })}
      >
        {kinds.map((kind) => (
          <option key={kind} value={kind}>
            {t(`kinds.${kind}`)}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect
        label={t('rating')}
        value={filters.rating}
        onChange={(value) => update({ rating: value as CityRating })}
      >
        {ratings.map((rating) => (
          <option key={rating} value={rating}>
            {t(`ratings.${rating}`)}
          </option>
        ))}
      </FilterSelect>
      {children}
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

function FilterSelect({ label, value, onChange, children }: FilterSelectProps) {
  return (
    <NativeSelect
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 w-auto min-w-[calc(50%-0.25rem)] flex-1 sm:max-w-56 sm:min-w-0 sm:flex-none"
    >
      {children}
    </NativeSelect>
  );
}

interface CityTableRowProps {
  row: CityRow;
  position: number;
  countryShown: boolean;
  /** The first city of another country, while the table is grouped by country. */
  startsGroup: boolean;
}

function CityTableRow({ row, position, countryShown, startsGroup }: CityTableRowProps) {
  const t = useTranslations('stats.cityTable');
  const format = useFormatter();
  const cell = cn(
    'border-t py-2 pr-3 align-middle last:pr-0 sm:pr-4',
    startsGroup ? 'border-foreground/25' : 'border-foreground/10',
  );
  const flag = flagEmoji(row.countryCode);

  return (
    <tr className="hover:bg-muted/40">
      <td className={cn(cell, 'pr-3 text-right text-xs text-muted-foreground tabular-nums')}>
        {position}
      </td>
      <td className={cn(cell, columnClass.country)}>
        {countryShown && (
          <span className="inline-flex items-center gap-2 font-medium whitespace-nowrap">
            <span aria-hidden>{flag}</span>
            {row.countryName}
          </span>
        )}
      </td>
      <td className={cn(cell, columnClass.region, 'text-muted-foreground')}>{row.regionName}</td>
      <td className={cell}>
        {/* Names wrap: a table's column never gets narrower than a line that does not. */}
        <div className="flex items-baseline gap-2">
          <span aria-hidden className="shrink-0 md:hidden">
            {flag}
          </span>
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <Link
                href={`/map/cities/${row.cityId}`}
                className="rounded-sm font-medium [overflow-wrap:anywhere] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {row.name}
              </Link>
              {row.isNew && <NewBadge />}
            </div>
            {row.regionName && (
              <span className="text-xs text-muted-foreground md:hidden">{row.regionName}</span>
            )}
          </div>
        </div>
      </td>
      <td className={cn(cell, columnClass.population, 'text-right tabular-nums')}>
        {row.population !== null && format.number(row.population)}
      </td>
      <td className={cn(cell, 'text-right tabular-nums')}>
        {row.livedIn ? <LivedBadge label={t('livedIn')} /> : row.visits}
      </td>
      <td className={cn(cell, 'text-right')}>
        {row.rating !== null && (
          <RatingValue value={row.rating} className="min-w-9 px-1 py-0.5 text-xs" />
        )}
      </td>
    </tr>
  );
}
