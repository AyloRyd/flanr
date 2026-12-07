'use client';

import type { CapitalStatus, SettlementType } from '@flanr/shared';
import { Crown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCapitalLabel } from '@/components/city/use-capital-label';
import { cn } from '@/lib/utils';

/** Where a city lies: its country and first-level region. */
export interface CardPlace {
  countryName: string;
  regionName: string | null;
}

/** What the card of a city shows. */
export interface CardCity {
  name: string;
  settlementType: SettlementType;
  capitalStatus: CapitalStatus;
  /** Undefined while it loads, null if it is not known. */
  place: CardPlace | null | undefined;
}

/**
 * A short card about a city that the user right-clicked on the map (§6.1): its type and place,
 * its name and what it is the capital of. A speech bubble whose tail points at the city; the
 * map's popup places it above the city, or beside it where there is no room.
 */
export function CityCard({ city }: { city: CardCity }) {
  const t = useTranslations('city');
  const { place } = city;
  const capital = useCapitalLabel(
    place ? city.capitalStatus : 'none',
    place?.countryName ?? '',
    place?.regionName ?? null,
  );
  const where =
    place === undefined
      ? '…'
      : place && [place.regionName, place.countryName].filter(Boolean).join(', ');

  return (
    <div
      role="tooltip"
      aria-busy={place === undefined}
      className="relative flex flex-col items-start gap-0.5 rounded-xl border bg-background px-3 py-2 font-sans text-foreground shadow-md"
    >
      <span aria-hidden className="city-card-tail" />
      <p className="text-xs font-medium text-muted-foreground">
        {[t(`settlementType.${city.settlementType}`), where].filter(Boolean).join(' · ')}
      </p>
      <p className="text-base font-semibold">{city.name}</p>
      {capital && (
        <p
          className={cn(
            'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
            // A country's capital stands out; a region's is quieter.
            city.capitalStatus === 'national'
              ? 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <Crown aria-hidden className="size-3" />
          {capital}
        </p>
      )}
    </div>
  );
}
