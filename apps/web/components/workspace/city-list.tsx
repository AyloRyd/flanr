'use client';

import type { MapCity } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { useLargeNav } from '@/components/workspace/sidebar/nav-item';
import { cn } from '@/lib/utils';

interface CityListProps<City extends MapCity> {
  /** The accessible name of the list. */
  label: string;
  cities: City[];
  /** What the list says without cities. */
  empty: string;
  /** Further information on a city's line, such as its visits. */
  details?: (city: City) => ReactNode;
  onSelect: (city: City) => void;
}

/**
 * The cities of one of the user's lists next to the map, sorted by name, with a filter
 * (FR-MAP-008). Choosing a city moves the map to it and opens its panel.
 */
export function CityList<City extends MapCity>({
  label,
  cities,
  empty,
  details,
  onSelect,
}: CityListProps<City>) {
  const t = useTranslations('workspace');
  const large = useLargeNav();
  const [filter, setFilter] = useState('');
  const shown = useMemo(() => {
    const words = filter.trim().toLocaleLowerCase();
    return cities
      .filter((city) => city.name.toLocaleLowerCase().includes(words))
      .toSorted((a, b) => a.name.localeCompare(b.name));
  }, [cities, filter]);

  if (cities.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <Input
        type="search"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder={t('filter')}
        aria-label={t('filterOf', { list: label })}
        className={cn(large && 'h-11 text-base')}
      />
      <ul aria-label={label} className="flex flex-col overflow-y-auto">
        {shown.map((city) => (
          <li key={city.cityId}>
            <button
              type="button"
              onClick={() => onSelect(city)}
              className={cn(
                'flex w-full items-center gap-2 rounded-md text-left hover:bg-muted',
                large ? 'min-h-12 px-3 py-2.5 text-base' : 'px-2.5 py-1.5 text-sm',
              )}
            >
              <span className="min-w-0 flex-1 truncate">
                {city.name}
                <span className={cn('ml-1.5 text-muted-foreground', large ? 'text-sm' : 'text-xs')}>
                  {city.countryCode}
                </span>
              </span>
              {details?.(city)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
