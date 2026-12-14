'use client';

import type { StatsCity, StatsCountry } from '@flanr/shared';
import { House } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { RatingValue } from '@/components/city/rating-value';
import { Button } from '@/components/ui/button';
import { flagEmoji } from '@/lib/flag';
import { CityLink } from './city-link';

/** How many countries and cities show before the button for all of them. */
const shownCountries = 8;
const shownCities = 10;

/** The countries of the period (FR-STAT-002) and its cities, the most visited first. */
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
  const [all, setAll] = useState(false);
  const shown = all ? countries : countries.slice(0, shownCountries);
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
      <ShowAll total={countries.length} limit={shownCountries} all={all} onChange={setAll} />
    </section>
  );
}

function CityRanking({ cities }: { cities: StatsCity[] }) {
  const t = useTranslations('stats.places');
  const [all, setAll] = useState(false);
  const shown = all ? cities : cities.slice(0, shownCities);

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
            {city.livedIn && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-lived/10 px-1.5 py-0.5 text-xs font-medium text-lived">
                <House aria-hidden className="size-3" />
                {t('livedIn')}
              </span>
            )}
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
      <ShowAll total={cities.length} limit={shownCities} all={all} onChange={setAll} />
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

/** Marks a city or a country first visited in the period. */
function NewBadge() {
  const t = useTranslations('stats.places');
  return (
    <span className="shrink-0 rounded-md border border-visits-3/40 px-1.5 py-px text-xs font-medium text-visits-3">
      {t('new')}
    </span>
  );
}

interface ShowAllProps {
  total: number;
  limit: number;
  all: boolean;
  onChange: (all: boolean) => void;
}

function ShowAll({ total, limit, all, onChange }: ShowAllProps) {
  const t = useTranslations('stats.places');
  if (total <= limit) return null;
  return (
    <Button variant="outline" className="self-start" onClick={() => onChange(!all)}>
      {all ? t('showFewer') : t('showAll', { count: total })}
    </Button>
  );
}
