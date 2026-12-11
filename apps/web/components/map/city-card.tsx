'use client';

import type { CapitalStatus, SettlementType } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { CapitalBadge } from '@/components/city/capital-badge';
import { useCapitalLabel } from '@/components/city/use-capital-label';
import type { CityEmblemImages } from '@/lib/map-actions';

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
  /** Undefined while they load, null if they are not known. */
  emblems: CityEmblemImages | null | undefined;
}

/**
 * A short card about a city that the user right-clicked or rests the pointer on (§6.1): its
 * coat of arms, type and place, its name with its flag and what it is the capital of. A speech
 * bubble whose tail points at the city; the map's popup places it above the city, or beside it
 * where there is no room. The flag and coat of arms show only where there are pictures of them.
 */
export function CityCard({ city }: { city: CardCity }) {
  const t = useTranslations('city');
  const tEmblems = useTranslations('city.emblems.alt');
  const { place, emblems } = city;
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
      aria-busy={place === undefined || emblems === undefined}
      className="city-card-body relative flex items-center gap-3 rounded-xl border bg-background px-3 py-2 font-sans text-foreground shadow-md"
    >
      <span aria-hidden className="city-card-tail" />
      {emblems?.coatOfArms && (
        // A plain img: Wikimedia already serves a picture of the right size.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={emblems.coatOfArms}
          alt={tEmblems('coatOfArms')}
          className="h-12 w-10 shrink-0 object-contain drop-shadow-sm"
        />
      )}
      <div className="flex min-w-0 flex-col items-start gap-0.5">
        <p className="text-xs font-medium text-muted-foreground">
          {[t(`settlementType.${city.settlementType}`), where].filter(Boolean).join(' · ')}
        </p>
        <p className="flex items-center gap-2 text-base font-semibold">
          {city.name}
          {emblems?.flag && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={emblems.flag}
              alt={tEmblems('flag')}
              className="h-4 w-auto max-w-8 shrink-0 rounded-[2px] object-contain shadow-[0_0_0_1px_var(--border)]"
            />
          )}
        </p>
        {capital && city.capitalStatus !== 'none' && (
          <CapitalBadge status={city.capitalStatus} label={capital} className="mt-1" />
        )}
      </div>
    </div>
  );
}
