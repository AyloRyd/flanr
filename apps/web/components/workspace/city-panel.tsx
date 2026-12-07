import type { CityDetails, CommunityRating } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { CityFacts } from '@/components/city/city-facts';
import { CityEmblems } from '@/components/city/city-emblems';
import { CityHeader } from '@/components/city/city-header';
import { CityLinks } from '@/components/city/city-links';
import { CityShare } from '@/components/city/city-share';
import { CommunityRatingCard } from '@/components/city/community-rating-card';
import { OwnCityCard } from '@/components/city/own-city-card';
import { MapSelection } from '@/components/workspace/map-selection';
import { PanelSheet, SheetBar } from '@/components/workspace/panel-sheet';
import type { OwnData } from '@/lib/city-page';
import { cityShape } from '@/lib/map/layers';

interface CityPanelProps {
  city: CityDetails;
  rating: CommunityRating;
  own: OwnData | null;
}

/**
 * The city panel at the side of the map (FR-MAP-004): what the city page shows, with the
 * actions, and a way to expand it to the full city page. It opens from the bottom on phones,
 * where it is a sheet that can also be dragged up to fill the screen.
 */
export function CityPanel({ city, rating, own }: CityPanelProps) {
  const t = useTranslations('workspace.panel');
  const view = cityShape(city).view;
  const page = `/cities/${city.id}`;

  return (
    <PanelSheet
      // A new city starts with the sheet at its height.
      key={city.id}
      label={t('label', { city: city.name })}
      className="absolute inset-x-0 bottom-0 z-30 max-h-[50svh] rounded-t-2xl border bg-background shadow-lg sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-3 sm:max-h-none sm:w-[26rem] sm:rounded-2xl"
    >
      <MapSelection
        city={{
          id: city.id,
          position: [city.centre.longitude, city.centre.latitude],
          settlementType: city.settlementType,
          bounds: 'bounds' in view ? view.bounds : null,
        }}
      />
      <SheetBar
        actions={<CityShare city={city} />}
        pageHref={page}
        closeHref="/map"
        labels={{ expand: t('expand'), close: t('close'), back: t('backToMap') }}
      />
      <div className="flex flex-col gap-5 px-5 pb-5">
        <CityHeader city={city} own={own} compact />
        <CommunityRatingCard rating={rating} collapsibleCriteria />
        {own && (
          <OwnCityCard
            cityName={city.name}
            data={own.data}
            criteria={rating.criteria.map(({ key, name }) => ({ key, name }))}
            visits={own.visits}
            registeredOn={own.registeredOn}
            username={own.username}
          />
        )}
        <CityFacts city={city} />
        <CityEmblems city={city} />
        <CityLinks city={city} />
      </div>
    </PanelSheet>
  );
}
