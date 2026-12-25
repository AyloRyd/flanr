import type { SettlementType } from '@flanr/shared';
import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { PanelSheet, SheetBar } from '@/components/workspace/panel-sheet';
import { cn } from '@/lib/utils';
import { panelFrameClass } from './panel-frame';

/** What the map or a list already knows of a city whose panel is still loading. */
export interface OpeningCity {
  cityId: number;
  name: string | null;
  settlementType: SettlementType | null;
}

/**
 * The city panel from the click on a city until its data is there (FR-MAP-004): the same frame
 * and bar with the city's name, and grey blocks in the places of what is still to come.
 */
export function OpeningPanel({ city, onClose }: { city: OpeningCity; onClose: () => void }) {
  const t = useTranslations('workspace.panel');
  const tCity = useTranslations('city');

  return (
    <PanelSheet
      key={city.cityId}
      label={city.name === null ? t('loading') : t('label', { city: city.name })}
      busy
      // On phones as high as the panel gets, which holds more than this.
      className={cn(panelFrameClass, 'h-[50svh] sm:h-auto')}
    >
      <SheetBar
        // The share button, which needs the city.
        actions={
          <span aria-hidden className="flex size-8 items-center justify-center">
            <Share2 className="size-4" />
          </span>
        }
        pageHref={`/cities/${city.cityId}`}
        closeHref="/map"
        onClose={onClose}
        labels={{ expand: t('expand'), close: t('close'), back: t('backToMap') }}
      />
      <div className="flex flex-col gap-5 px-5 pb-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <Block className="h-20 w-16 rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {city.settlementType ? tCity(`settlementType.${city.settlementType}`) : '\u00a0'}
              </p>
              {city.name === null ? (
                <Block className="h-9 w-40 rounded-lg" />
              ) : (
                <h1 className="min-w-0 text-3xl leading-tight font-bold tracking-tight break-words">
                  {city.name}
                </h1>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Block className="h-10 rounded-xl" />
            <Block className="h-10 rounded-xl" />
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t pt-5">
          <Block className="h-4 w-16 rounded" />
          <div className="grid grid-cols-2 gap-2">
            {['population', 'density', 'area', 'elevation', 'founded', 'firstMentioned'].map(
              (fact) => (
                <Block key={fact} className="h-15 rounded-xl" />
              ),
            )}
          </div>
        </div>
      </div>
    </PanelSheet>
  );
}

/** A grey block in the place of something that is still loading. */
function Block({ className }: { className: string }) {
  return <span aria-hidden className={cn('block shrink-0 animate-pulse bg-muted', className)} />;
}
