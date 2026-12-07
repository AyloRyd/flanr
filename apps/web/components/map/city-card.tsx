'use client';

import type { MapCity } from '@flanr/shared';
import { Crown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCapitalLabel } from '@/components/city/use-capital-label';

/**
 * A short card about a visited city that the user right-clicked on the map (§6.1): its type and
 * place, its name and what it is the capital of. A speech bubble whose tail points at the
 * marker; the map's popup places it above the marker, or beside it where there is no room.
 */
export function CityCard({ city }: { city: MapCity }) {
  const t = useTranslations('city');
  const place = [city.regionName, city.countryName].filter(Boolean).join(', ');
  const capital = useCapitalLabel(city.capitalStatus, city.countryName, city.regionName);

  return (
    <div
      role="tooltip"
      className="relative flex flex-col items-start gap-0.5 rounded-xl border bg-background px-3 py-2 font-sans text-foreground shadow-md"
    >
      <span aria-hidden className="city-card-tail" />
      <p className="text-xs font-medium text-muted-foreground">
        {t(`settlementType.${city.settlementType}`)} · {place}
      </p>
      <p className="text-base font-semibold">{city.name}</p>
      {capital && (
        <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
          <Crown aria-hidden className="size-3" />
          {capital}
        </p>
      )}
    </div>
  );
}
