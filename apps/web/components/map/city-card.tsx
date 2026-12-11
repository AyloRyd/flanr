'use client';

import type { CapitalStatus, SettlementType } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CapitalBadge } from '@/components/city/capital-badge';
import { useCapitalLabel } from '@/components/city/use-capital-label';
import type { CityEmblemImages } from '@/lib/map-actions';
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
      {emblems === undefined ? (
        <ShieldSkeleton className={coatOfArmsBox} />
      ) : (
        emblems?.coatOfArms && (
          <Emblem src={emblems.coatOfArms} alt={tEmblems('coatOfArms')} box={coatOfArmsBox} />
        )
      )}
      <div className="flex min-w-0 flex-col items-start gap-0.5">
        <p className="text-xs font-medium text-muted-foreground">
          {[t(`settlementType.${city.settlementType}`), where].filter(Boolean).join(' · ')}
        </p>
        <p className="flex items-center gap-2 text-base font-semibold">
          {city.name}
          {emblems === undefined ? (
            <Skeleton className={flagBox} />
          ) : (
            emblems?.flag && <Emblem src={emblems.flag} alt={tEmblems('flag')} box={flagBox} flag />
          )}
        </p>
        {capital && city.capitalStatus !== 'none' && (
          <CapitalBadge status={city.capitalStatus} label={capital} className="mt-1" />
        )}
      </div>
    </div>
  );
}

/** The boxes of the pictures, which their skeletons fill while they load. */
const coatOfArmsBox = 'h-12 w-10';
const flagBox = 'h-5 w-7';

/** A grey block that pulses in place of a picture that is still loading. */
function Skeleton({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn('shrink-0 animate-pulse rounded-[3px] bg-muted', className)} />
  );
}

/** A grey shield that pulses in place of a coat of arms that is still loading. */
function ShieldSkeleton({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 48"
      className={cn('shrink-0 animate-pulse fill-muted', className)}
    >
      <path d="M3 3h34v19c0 12-7 19.5-17 23C10 41.5 3 34 3 22z" />
    </svg>
  );
}

/**
 * The coat of arms or the flag, with a skeleton in its place until the picture has loaded. A
 * picture that cannot be loaded leaves no gap.
 */
function Emblem({
  src,
  alt,
  box,
  flag = false,
}: {
  src: string;
  alt: string;
  box: string;
  flag?: boolean;
}) {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  if (state === 'failed') return null;

  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center',
        !flag || state === 'loading' ? box : 'h-5',
      )}
    >
      {state === 'loading' &&
        (flag ? (
          <Skeleton className="absolute inset-0" />
        ) : (
          <ShieldSkeleton className="absolute inset-0 size-full" />
        ))}
      {/* A plain img: Wikimedia already serves a picture of the right size. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onLoad={() => setState('loaded')}
        onError={() => setState('failed')}
        className={cn(
          'object-contain transition-opacity',
          state === 'loading' && 'opacity-0',
          flag
            ? 'h-5 w-auto max-w-10 rounded-[2px] shadow-[0_0_0_1px_var(--border)]'
            : 'absolute inset-0 size-full drop-shadow-sm',
        )}
      />
    </span>
  );
}
