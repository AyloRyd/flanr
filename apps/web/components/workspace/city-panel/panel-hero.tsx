import type { CityDetails, CityEmblem, CommunityRating } from '@flanr/shared';
import { Flag, Heart, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CapitalBadge } from '@/components/city/capital-badge';
import { LogVisitButton } from '@/components/city/log-visit-button';
import { PlanButton } from '@/components/city/plan-button';
import { StrikeLine } from '@/components/city/strike-line';
import { useCapitalLabel } from '@/components/city/use-capital-label';
import { Button } from '@/components/ui/button';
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
                <li className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {t('partOf', { municipality: city.municipality.name })}
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* One segmented button: shared outer corners, each part in its own colour. */}
        <div className="flex items-start">
          <LogVisitButton
            cityId={city.id}
            cityName={city.name}
            registeredOn={own?.registeredOn ?? null}
            buttonClassName="h-10 rounded-r-none px-2"
          />
          {/* A visited city cannot be planned; the button stays, inactive (FR-LIST-002, BR-004). */}
          <PlanButton
            cityId={city.id}
            signedIn={own !== null}
            planned={own?.data.planned ?? false}
            iconOnly
            unavailable={own?.data.visited ?? false}
            buttonClassName="-ml-px size-10 rounded-none"
          />
          <WishlistSoon />
        </div>
        <div className="ml-auto">
          <PanelCommunityRating rating={rating} />
        </div>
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

/** The Wishlist, which is coming: shown, inactive, with a tooltip that says so. */
function WishlistSoon() {
  const t = useTranslations('city');

  return (
    // An inactive button shows no tooltip of its own, so the wrapper carries it.
    <span title={t('wishlistSoon')} className="inline-flex">
      <Button
        variant="outline"
        size="icon-lg"
        disabled
        aria-label={t('wishlistSoon')}
        className="relative -ml-px size-10 rounded-l-none rounded-r-xl"
      >
        <Heart aria-hidden />
        <StrikeLine />
      </Button>
    </span>
  );
}
