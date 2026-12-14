'use client';

import type { StatsCity, StatsCountry } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { RatingValue } from '@/components/city/rating-value';
import { Button } from '@/components/ui/button';
import { flagEmoji } from '@/lib/flag';
import { LivedBadge, NewBadge } from './badges';
import { CityLink } from './city-link';
import { TabLink } from './stats-tabs';

/** How many countries and cities the overview shows; their tabs have all of them. */
const shownCountries = 8;
const shownCities = 10;

/**
 * The period's most visited countries (FR-STAT-002) and cities, with links to the tabs that
 * have all of them.
 */
export function StatsPlaces({
  countries,
  cities,
}: {
  countries: StatsCountry[];
  cities: StatsCity[];
}) {
  if (cities.length === 0) return null;
  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <CountryList countries={countries} />
      <CityRanking cities={cities} />
    </div>
  );
}

function CountryList({ countries }: { countries: StatsCountry[] }) {
  const t = useTranslations('stats.places');
  const shown = countries.slice(0, shownCountries);
  const peak = Math.max(1, ...countries.map((country) => country.visits));

  return (
    <section aria-labelledby="stats-countries" className="flex flex-col gap-5">
      <SectionTitle id="stats-countries" title={t('countries')} count={countries.length} />
      <ul className="flex flex-col gap-4">
        {shown.map((country) => (
          <li key={country.code} className="flex flex-col gap-1.5">
            <div className="flex items-baseline gap-2">
              <span aria-hidden>{flagEmoji(country.code)}</span>
              <span className="min-w-0 truncate font-medium">{country.name}</span>
              {country.isNew && <NewBadge />}
              <span className="ml-auto shrink-0 text-sm text-muted-foreground tabular-nums">
                {t('countryFacts', { cities: country.cities, visits: country.visits })}
              </span>
            </div>
            <div aria-hidden className="h-1.5 rounded-[2px] bg-foreground/10">
              <div
                className="h-full rounded-[2px] bg-visits-2"
                style={{ width: `${(country.visits / peak) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      {countries.length > shownCountries && (
        <Button asChild variant="outline" className="self-start">
          <TabLink tab="countries">{t('allCountries', { count: countries.length })}</TabLink>
        </Button>
      )}
    </section>
  );
}

function CityRanking({ cities }: { cities: StatsCity[] }) {
  const t = useTranslations('stats.places');
  const shown = cities.slice(0, shownCities);

  return (
    <section aria-labelledby="stats-cities" className="flex flex-col gap-5">
      <SectionTitle id="stats-cities" title={t('cities')} count={cities.length} />
      <ol className="flex flex-col">
        {shown.map((city, index) => (
          <li
            key={city.cityId}
            className="flex min-h-11 items-center gap-3 border-b border-foreground/10 py-1.5 last:border-b-0"
          >
            <span className="w-6 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <CityLink city={city} className="flex-1 font-medium" />
            {city.isNew && <NewBadge />}
            {city.livedIn && <LivedBadge label={t('livedIn')} />}
            {city.visits > 0 && (
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {t('visits', { count: city.visits })}
              </span>
            )}
            {city.rating !== null && (
              <RatingValue value={city.rating} className="min-w-9 shrink-0 px-1 py-0.5 text-xs" />
            )}
          </li>
        ))}
      </ol>
      {cities.length > shownCities && (
        <Button asChild variant="outline" className="self-start">
          <TabLink tab="cities">{t('allCities', { count: cities.length })}</TabLink>
        </Button>
      )}
    </section>
  );
}

function SectionTitle({ id, title, count }: { id: string; title: string; count: number }) {
  return (
    <h2 id={id} className="flex items-baseline gap-2 text-xl font-semibold tracking-tight">
      {title}
      <span className="text-base font-normal text-muted-foreground tabular-nums">{count}</span>
    </h2>
  );
}
