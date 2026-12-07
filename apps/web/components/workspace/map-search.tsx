'use client';

import type { CitySearchResult } from '@flanr/shared';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useState } from 'react';
import { findCities } from '@/lib/fresh-actions';
import { cn } from '@/lib/utils';

interface MapSearchProps {
  onSelectCity: (city: CitySearchResult) => void;
  className?: string;
}

/**
 * The search bar of the map (§6.1): cities found as the user types, which open on
 * the map (FR-SRCH-001, FR-SRCH-002), and a link to all results on the search page.
 */
export function MapSearch({ onSelectCity, className }: MapSearchProps) {
  const t = useTranslations('workspace.search');
  const tCity = useTranslations('city');
  const id = useId();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<CitySearchResult[] | null>(null);
  const [open, setOpen] = useState(false);
  const text = query.trim();

  // Searches a moment after the user stops typing.
  useEffect(() => {
    if (!text) return;
    let current = true;
    const timer = setTimeout(async () => {
      const cities = await findCities(text);
      if (current) setFound(cities);
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);

  const pick = (city: CitySearchResult) => {
    setOpen(false);
    setQuery('');
    setFound(null);
    onSelectCity(city);
  };

  const showResults = open && text !== '' && found !== null;

  return (
    <div className={cn('flex min-w-0 items-center gap-2 sm:gap-2.5 sm:pl-1.5', className)}>
      <Search aria-hidden className="size-4 shrink-0 text-muted-foreground sm:size-4.5" />
      <input
        type="search"
        role="combobox"
        aria-label={t('label')}
        aria-expanded={showResults}
        aria-controls={`${id}-results`}
        aria-autocomplete="list"
        autoComplete="off"
        enterKeyHint="search"
        placeholder={t('label')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          if (!event.target.value.trim()) setFound(null);
        }}
        onFocus={() => setOpen(true)}
        // Later than a tap on a result, which would otherwise be lost with the list.
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false);
          const [first] = found ?? [];
          if (event.key === 'Enter' && first) pick(first);
        }}
        className="h-9 min-w-0 flex-1 bg-transparent text-base sm:h-10 outline-none placeholder:text-muted-foreground"
      />
      {showResults && (
        <div
          id={`${id}-results`}
          // Only the results scroll: the link to all of them stays in view below.
          className="absolute inset-x-0 top-full mt-2 flex flex-col overflow-hidden rounded-2xl border bg-background shadow-lg"
        >
          {found.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">{t('none')}</p>
          ) : (
            // Rows of one height, and room for a whole number of them in at most 60% of the
            // screen less the link, so that no result is cut off at the bottom.
            <ul
              role="listbox"
              aria-label={t('results')}
              className="max-h-[round(down,calc(60svh-3rem),3.75rem)] overflow-y-auto"
            >
              {found.map((city) => {
                const place = [
                  tCity(`settlementType.${city.settlementType}`),
                  city.municipality && tCity('partOf', { municipality: city.municipality }),
                  city.region,
                  city.country.name,
                ]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <li key={city.id} role="option" aria-selected={false}>
                    <button
                      type="button"
                      onClick={() => pick(city)}
                      className="flex h-15 w-full flex-col items-start justify-center px-4 text-left hover:bg-muted"
                    >
                      <span className="w-full truncate font-medium">{city.name}</span>
                      <span className="w-full truncate text-sm text-muted-foreground">{place}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href={`/search?q=${encodeURIComponent(text)}`}
            className="block shrink-0 border-t px-4 py-2.5 text-sm font-medium text-primary"
          >
            {t('all')}
          </Link>
        </div>
      )}
    </div>
  );
}
