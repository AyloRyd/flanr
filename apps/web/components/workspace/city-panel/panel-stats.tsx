import type { CityDetails, CommunityRating } from '@flanr/shared';
import { ChevronDown } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { RatingValue } from '@/components/city/rating-value';

interface Tile {
  key: string;
  label: string;
  value: ReactNode;
  note?: string;
}

/**
 * The city in numbers, as tiles: the community rating first, then the facts that are known.
 * A fact that is not known is left out (FR-CITY-001…003). The criteria of the community rating
 * fold out below the tiles (§6.1).
 */
export function PanelStats({ city, rating }: { city: CityDetails; rating: CommunityRating }) {
  const t = useTranslations('city');
  const format = useFormatter();
  const number = (value: number, digits = 0) =>
    format.number(value, { maximumFractionDigits: digits });

  const tiles: Tile[] = [
    {
      key: 'rating',
      label: t('communityRating'),
      value:
        rating.average === null ? (
          <span className="text-base font-normal text-muted-foreground">{t('notRated')}</span>
        ) : (
          <RatingValue value={rating.average} className="mt-0.5 min-w-0 px-2 py-0 text-lg" />
        ),
      note: t('ratingCount', { count: rating.count }),
    },
  ];
  if (city.population !== null) {
    tiles.push({
      key: 'population',
      label: t('population'),
      value: format.number(city.population, { notation: 'compact', maximumSignificantDigits: 3 }),
      ...(city.populationYear === null ? {} : { note: String(city.populationYear) }),
    });
  }
  if (city.areaKm2 !== null) {
    tiles.push({
      key: 'area',
      label: t('area'),
      value: t('areaValue', { area: number(city.areaKm2) }),
      ...(city.population !== null && city.areaKm2 > 0
        ? { note: t('densityValue', { density: number(city.population / city.areaKm2) }) }
        : {}),
    });
  }
  if (city.elevationM !== null) {
    tiles.push({
      key: 'elevation',
      label: t('elevation'),
      value: t('elevationValue', { elevation: number(city.elevationM) }),
    });
  }
  if (city.founded !== null) {
    tiles.push({ key: 'founded', label: t('foundedShort'), value: String(city.founded) });
  }

  return (
    <section aria-label={t('facts')} className="flex flex-col gap-3">
      <dl className="grid grid-cols-2 gap-2">
        {tiles.map((tile) => (
          <div key={tile.key} className="flex flex-col rounded-xl bg-secondary/60 px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">{tile.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{tile.value}</dd>
            {tile.note && <dd className="text-xs text-muted-foreground">{tile.note}</dd>}
          </div>
        ))}
      </dl>
      {rating.average !== null && <RatingCriteria rating={rating} />}
    </section>
  );
}

function RatingCriteria({ rating }: { rating: CommunityRating }) {
  const t = useTranslations('city');

  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
        {t('criteria')}
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <dl className="mt-2 divide-y">
        {rating.criteria.map((criterion) => (
          <div key={criterion.key} className="flex items-center justify-between gap-4 py-2">
            <dt className="text-sm">{criterion.name}</dt>
            <dd className="flex items-center gap-2 text-xs text-muted-foreground">
              {criterion.average === null ? (
                t('notRated')
              ) : (
                <>
                  {t('ratingCount', { count: criterion.count })}
                  <RatingValue value={criterion.average} className="min-w-10 text-sm" />
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
