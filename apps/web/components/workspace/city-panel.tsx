import type { CityDetails, CommunityRating } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { CityShare } from '@/components/city/city-share';
import { PanelFacts } from '@/components/workspace/city-panel/panel-facts';
import { PanelHero } from '@/components/workspace/city-panel/panel-hero';
import { PanelLinks } from '@/components/workspace/city-panel/panel-links';
import { PanelOwn } from '@/components/workspace/city-panel/panel-own';
import { PanelSources } from '@/components/workspace/city-panel/panel-sources';
import { WholeOrBelow } from '@/components/workspace/city-panel/whole-or-below';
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
 *
 * From the top: the city with its coat of arms, flag and community rating and the actions, its
 * facts, the user's own city, the links, and the sources of the flag and the coat of arms.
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
      // On phones it runs to the bottom edge of the screen, under the navigation bar of the
      // Android app, and full it runs under the status bar too, its content clear of both.
      className="absolute inset-x-0 -bottom-(--inset-bottom) z-30 max-h-[50svh] rounded-t-2xl border bg-background pb-(--inset-bottom) shadow-lg data-expanded:pt-(--inset-top) sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-3 sm:max-h-none sm:w-[26rem] sm:rounded-2xl sm:pb-0"
    >
      <MapSelection
        city={{
          id: city.id,
          position: [city.centre.longitude, city.centre.latitude],
          settlementType: city.settlementType,
          bounds: 'bounds' in view ? view.bounds : null,
          boundary: city.boundary,
        }}
      />
      <SheetBar
        actions={<CityShare city={city} />}
        pageHref={page}
        closeHref="/map"
        labels={{ expand: t('expand'), close: t('close'), back: t('backToMap') }}
      />
      <div className="flex flex-col gap-5 px-5 pb-5">
        <PanelHero city={city} rating={rating} own={own} />
        <PanelFacts city={city} />
        {own && (
          <PanelOwn
            cityName={city.name}
            own={own}
            criteria={rating.criteria.map(({ key, name }) => ({ key, name }))}
          />
        )}
        <PanelLinks city={city} />
        {/* The small print shows whole or only on scrolling, never cut by the panel's edge. */}
        {(city.flag.status !== 'none' || city.coatOfArms.status !== 'none') && (
          <WholeOrBelow>
            <PanelSources city={city} />
          </WholeOrBelow>
        )}
      </div>
    </PanelSheet>
  );
}
