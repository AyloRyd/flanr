import type { CityDetails, CityEmblem, CommunityRating } from '@flanr/shared';
import { Flag, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CapitalBadge } from '@/components/city/capital-badge';
import { LogVisitButton } from '@/components/city/log-visit-button';
import { DefaultListButton } from '@/components/city/default-list-button';
import { useCapitalLabel } from '@/components/city/use-capital-label';
import type { OwnData } from '@/lib/city-page';
import { PanelCommunityRating } from './panel-community-rating';

/**
 * The top of the city panel: the coat of arms beside the name and place, the flag, what the city
 * is the capital or a part of under the name, the community
 * rating, what the city is the capital or a part of, and the actions to log a visit and to plan
 * it (FR-CITY-001, FR-CITY-003, FR-CITY-012, FR-MAP-004).
 */
export function PanelHero({
  city,
  rating,
  own,
}: {
  city: CityDetails;
  rating: CommunityRating;
  own: OwnData | null;
}) {
  const t = useTranslations('city');
  const place = [city.region?.name, city.country.name].filter(Boolean).join(', ');
  const capital = useCapitalLabel(city.capitalStatus, city.country.name, city.region?.name ?? null);

  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <CoatOfArms emblem={city.coatOfArms} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t(`settlementType.${city.settlementType}`)} · {place}
          </p>
          <div className="flex items-center gap-3">
            <h1 className="min-w-0 text-3xl leading-tight font-bold tracking-tight break-words">
              {city.name}
            </h1>
            <FlagChip emblem={city.flag} />
          </div>
          {city.nameEn !== city.name && (
            <p className="text-muted-foreground" lang="en">
              {city.nameEn}
            </p>
          )}
          {(city.municipality || capital) && (
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {capital && city.capitalStatus !== 'none' && (
                <li>
                  <CapitalBadge status={city.capitalStatus} label={capital} />
                </li>
              )}
              {city.municipality && (
                <li className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {t('partOf', { municipality: city.municipality.name })}
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      {/* The actions and the community rating share the row in halves, on any screen. */}
      <div className="grid grid-cols-2 items-center gap-2">
        {/* One segmented button: shared outer corners, each part in its own colour. The pink part
            fills its border too, so that the pale borders of the others make the block no
            higher than it. */}
        <div className="flex min-w-0 items-start">
          <LogVisitButton
            cityId={city.id}
            cityName={city.name}
            registeredOn={own?.registeredOn ?? null}
            lived={own?.data.lived != null}
            // Without its icon where the half of a narrow phone leaves too little room.
            className="@container min-w-0 flex-1 items-stretch"
            buttonClassName="h-10 min-w-0 rounded-r-none bg-clip-border px-2 @max-[6.75rem]:px-1.5 @max-[6.75rem]:[&>svg]:hidden"
          />
          {/* A visited city can be neither planned nor in the Wishlist; the buttons stay,
              inactive (BR-004). A city moves between the two lists with one click. */}
          <DefaultListButton
            list="planned"
            cityId={city.id}
            signedIn={own !== null}
            listed={own?.data.planned ?? false}
            iconOnly
            unavailable={own?.data.visited ?? false}
            buttonClassName="-ml-px h-10 w-9 rounded-none border-border/60 dark:border-input/50"
          />
          <DefaultListButton
            list="wishlist"
            cityId={city.id}
            signedIn={own !== null}
            listed={own?.data.wishlist ?? false}
            iconOnly
            unavailable={own?.data.visited ?? false}
            buttonClassName="-ml-px h-10 w-9 rounded-l-none rounded-r-xl border-border/60 dark:border-input/50"
          />
        </div>
        <PanelCommunityRating rating={rating} className="w-full" />
      </div>
    </header>
  );
}

/** The coat of arms, or an outline of a shield where there is no picture to show (BR-018). */
function CoatOfArms({ emblem }: { emblem: CityEmblem }) {
  const t = useTranslations('city.emblems');

  if (emblem.status !== 'available') {
    const caption = t(`${emblem.status}.coatOfArms`);
    return (
      <div
        role="img"
        aria-label={caption}
        title={caption}
        className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed text-muted-foreground"
      >
        <Shield aria-hidden className="size-7" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <div className="flex h-20 w-16 shrink-0 items-center justify-center">
      {/* A plain img: Wikimedia already serves a picture of the right size. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={emblem.imageUrl}
        alt={t('alt.coatOfArms')}
        className="max-h-full max-w-full object-contain drop-shadow-sm"
      />
    </div>
  );
}

/** The flag as a small chip beside the name, or a flag icon where there is none to show. */
function FlagChip({ emblem }: { emblem: CityEmblem }) {
  const t = useTranslations('city.emblems');

  if (emblem.status !== 'available') {
    const caption = t(`${emblem.status}.flag`);
    return (
      <span
        role="img"
        aria-label={caption}
        title={caption}
        className="flex h-8 w-12 shrink-0 items-center justify-center rounded border border-dashed text-muted-foreground"
      >
        <Flag aria-hidden className="size-4" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={emblem.imageUrl}
      alt={t('alt.flag')}
      className="h-8 w-auto max-w-16 shrink-0 rounded object-contain shadow-[0_0_0_1px_var(--border)]"
    />
  );
}
