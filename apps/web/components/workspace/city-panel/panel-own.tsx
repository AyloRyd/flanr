import type { Criterion } from '@flanr/shared';
import { Home, ListPlus, Star } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { AddToListButton } from '@/components/city/add-to-list-button';
import { LivedCityControl } from '@/components/city/lived-city-control';
import { livedPeriod } from '@/components/city/own-city-card';
import { OwnVisits } from '@/components/city/own-visits';
import { RateButton } from '@/components/city/rate-button';
import { RatingValue } from '@/components/city/rating-value';
import type { OwnData } from '@/lib/city-page';
import { profilePath } from '@/lib/profile';
import { formatVisitDateForDisplay } from '@/lib/visit-date';
import { cn } from '@/lib/utils';
import { PanelSection } from './panel-section';

interface PanelOwnProps {
  cityName: string;
  own: OwnData;
  /** The criteria the city can be rated by, in display order (FR-RATE-002). */
  criteria: Criterion[];
}

/**
 * The signed-in user's own city (FR-CITY-004), which only they see: tiles for their rating, the
 * lived-in mark and their lists, each opening what changes it, then their visits.
 */
export function PanelOwn({ cityName, own, criteria }: PanelOwnProps) {
  const t = useTranslations('city');
  const format = useFormatter();
  const date = (value: string) => formatVisitDateForDisplay(format, value);
  const { data } = own;
  const period = data.lived ? livedPeriod(data.lived, date, t).replace(/^, /, '') : '';

  return (
    <PanelSection title={t('yours')}>
      <div
        className={cn(
          'grid divide-x overflow-hidden rounded-xl border',
          data.visited ? 'grid-cols-3' : 'grid-cols-2',
        )}
      >
        {/* Only a visited or lived-in city can be rated (FR-RATE-001, BR-005). */}
        {data.visited && (
          <RateButton
            cityId={data.cityId}
            cityName={cityName}
            criteria={criteria}
            rating={data.rating}
            tile={{
              icon: <Star aria-hidden />,
              label: t('tiles.rating'),
              state: data.rating ? (
                <RatingValue
                  value={data.rating.subjective}
                  className="min-w-10 rounded-md py-0.5"
                />
              ) : (
                t('tiles.rate')
              ),
            }}
          />
        )}
        <LivedCityControl
          cityId={data.cityId}
          cityName={cityName}
          data={data}
          tile={{
            icon: <Home aria-hidden />,
            label: data.lived
              ? t(data.lived.isCurrent ? 'tiles.livesHere' : 'tiles.livedHere')
              : t('tiles.lived'),
            state: data.lived ? period || t('tiles.livedAlways') : t('tiles.livedNo'),
          }}
        />
        <AddToListButton
          cityId={data.cityId}
          cityName={cityName}
          listIds={data.lists.map((list) => list.id)}
          tile={{
            icon: <ListPlus aria-hidden />,
            label: t('tiles.lists'),
            state:
              data.lists.length > 0
                ? t('tiles.listsCount', { count: data.lists.length })
                : t('tiles.listsNone'),
          }}
        />
      </div>

      {data.lists.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {data.lists.map((list) => (
            <li key={list.id}>
              <Link
                href={profilePath(own.username, `/lists/${list.id}`)}
                className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm hover:underline"
              >
                {list.title}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <OwnVisits
        cityId={data.cityId}
        data={data}
        visits={own.visits}
        registeredOn={own.registeredOn}
      />
    </PanelSection>
  );
}
