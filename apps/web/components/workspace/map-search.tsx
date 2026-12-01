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
 * The search bar of the map on phones (§6.1): cities found as the user types, which open on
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
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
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
        className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
      {showResults && (
        <div
          id={`${id}-results`}
          className="absolute inset-x-0 top-full mt-2 max-h-[60svh] overflow-y-auto rounded-xl border bg-background py-1 shadow-lg"
        >
          {found.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">{t('none')}</p>
          ) : (
            <ul role="listbox" aria-label={t('results')}>
              {found.map((city) => (
                <li key={city.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => pick(city)}
                    className="flex w-full flex-col items-start px-4 py-2 text-left hover:bg-muted"
                  >
                    <span className="font-medium">{city.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {[
                        tCity(`settlementType.${city.settlementType}`),
                        city.municipality && tCity('partOf', { municipality: city.municipality }),
                        city.region,
                        city.country.name,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/search?q=${encodeURIComponent(text)}`}
            className="block border-t px-4 py-2.5 text-sm font-medium text-primary"
          >
            {t('all')}
          </Link>
        </div>
      )}
    </div>
  );
}
