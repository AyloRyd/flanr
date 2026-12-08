'use client';

import type { UserMap } from '@flanr/shared';
import {
  ChevronDown,
  Footprints,
  Globe,
  Grid3x3,
  Map as MapIcon,
  MapPinned,
  Moon,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ToggleGroup } from 'radix-ui';
import { useMemo, type ReactNode } from 'react';
import { BaseStyleSwitch } from '@/components/map/base-map';
import { mapButtonClass } from '@/components/map/map-button';
import { MapLegend } from '@/components/map/map-legend';
import { Button } from '@/components/ui/button';
import { InfoTip } from '@/components/ui/info-tip';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Segmented } from '@/components/ui/segmented';
import { Switch } from '@/components/ui/switch';
import {
  mapLights,
  mapPalettes,
  projectionNames,
  type MapLight,
  type ProjectionName,
} from '@/lib/map/base-styles';
import { legendFor, mapModes, type MapMode } from '@/lib/map/markers';
import type { MapPrefs } from '@/lib/map/view-prefs';
import { cn } from '@/lib/utils';

const modeIcons: Record<MapMode, LucideIcon> = {
  visits: Footprints,
  rating: Star,
  population: Users,
};

const lightIcons: Record<MapLight, LucideIcon> = {
  dawn: Sunrise,
  day: Sun,
  dusk: Sunset,
  night: Moon,
};

/** The globe, and a grid of meridians and parallels for the flat map. */
const projectionIcons: Record<ProjectionName, LucideIcon> = { globe: Globe, mercator: Grid3x3 };

interface MapControlsProps {
  /** The signed-in user's cities; null for a guest, who has no modes. */
  data: UserMap | null;
  prefs: MapPrefs;
  onChange: (change: Partial<MapPrefs>) => void;
  className?: string;
}

/** The options that are switches. */
type ToggleKey = 'visited' | 'values' | 'smallMarkers' | 'cityMarkers' | 'boundaries';

/**
 * Which cities the map shows and how, behind a button at the corner of the map: the visited
 * cities at all, the mode with its legend (FR-MAP-005), small markers, values inside markers,
 * boundaries and markers for all cities (FR-MAP-003). A guest has only the last.
 */
export function CityControls({ data, prefs, onChange, className }: MapControlsProps) {
  const t = useTranslations('map');
  const tw = useTranslations('workspace');
  const legend = useMemo(() => legendFor(prefs.mode, data?.visited ?? []), [prefs.mode, data]);

  // Without the visited cities the options for them have nothing to change.
  const hidden = data !== null && !prefs.visited;

  const toggle = (key: ToggleKey, label: string, disabled = false) => (
    <div className="relative flex items-center gap-1 has-disabled:opacity-50">
      {key !== 'visited' && (
        // Above the row: below it the popup may end.
        <InfoTip
          label={tw('optionInfo.label', { option: label })}
          text={tw(`optionInfo.${key}`)}
          className="inset-x-0 bottom-full mb-1"
        />
      )}
      <Label htmlFor={`map-option-${key}`} className="font-normal">
        {label}
      </Label>
      <Switch
        id={`map-option-${key}`}
        checked={prefs[key]}
        disabled={disabled}
        // The whole line fades, the switch with it.
        className="ml-auto disabled:opacity-100"
        onCheckedChange={(checked) => onChange({ [key]: checked })}
      />
    </div>
  );

  return (
    <MapPopover
      label={tw('cityControls')}
      icon={<MapPinned className="size-5 sm:size-5.5" />}
      className={className}
    >
      {data && <div className="p-3">{toggle('visited', tw('showVisited'))}</div>}
      {data && (
        <div className={cn('flex flex-col gap-2 p-3', hidden && 'opacity-50')}>
          <p id="map-mode" className="text-xs font-medium text-muted-foreground">
            {t('mode.label')}
          </p>
          <ToggleGroup.Root
            type="single"
            value={prefs.mode}
            disabled={hidden}
            // Choosing the chosen mode again keeps it rather than leaving none.
            onValueChange={(mode) => mode && onChange({ mode: mode as MapMode })}
            aria-labelledby="map-mode"
            className="grid grid-cols-3 rounded-lg bg-muted p-0.5"
          >
            {mapModes.map((mode) => {
              const ModeIcon = modeIcons[mode];
              return (
                <ToggleGroup.Item
                  key={mode}
                  value={mode}
                  aria-label={t(`mode.${mode}`)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
                >
                  <ModeIcon aria-hidden className="size-3.5 shrink-0" />
                  {tw(`modes.${mode}`)}
                </ToggleGroup.Item>
              );
            })}
          </ToggleGroup.Root>
        </div>
      )}
      <div className="flex flex-col gap-3 p-3">
        {data && toggle('smallMarkers', tw('smallMarkers'), hidden)}
        {/* A small dot has no room for a value. */}
        {data && toggle('values', tw('values'), hidden || prefs.smallMarkers)}
        {data && toggle('boundaries', tw('boundaries'), hidden)}
        {toggle('cityMarkers', tw('cityMarkers'))}
      </div>
      {data && (
        <div className="flex flex-col gap-2 p-3">
          <button
            type="button"
            aria-expanded={prefs.legend}
            aria-controls="map-legend-entries"
            onClick={() => onChange({ legend: !prefs.legend })}
            className="flex items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {t('legend.title')}
            <ChevronDown
              aria-hidden
              className={cn('size-4 transition-transform', !prefs.legend && '-rotate-90')}
            />
          </button>
          {prefs.legend && (
            <div id="map-legend-entries">
              <MapLegend entries={legend} />
            </div>
          )}
        </div>
      )}
    </MapPopover>
  );
}

/**
 * How the map itself looks, for whatever it shows: the projection (FR-MAP-002), then the base
 * style (FR-MAP-001) and the map's own light and colours, apart from the interface's theme (§6.1),
 * which go together: satellite imagery has light and colours of its own.
 */
export function MapLookControls({ prefs, onChange, className }: Omit<MapControlsProps, 'data'>) {
  const t = useTranslations('map');
  const tw = useTranslations('workspace');
  // The imagery is a photo taken by day in its own colours: light and colours change nothing.
  const imagery = prefs.baseStyle === 'satellite';

  return (
    <MapPopover
      label={tw('lookControls')}
      icon={<MapIcon className="size-5 sm:size-5.5" />}
      className={className}
    >
      <div className="flex flex-col gap-2 p-3">
        <p className="text-xs font-medium text-muted-foreground">{t('projection.label')}</p>
        <Segmented
          label={t('projection.label')}
          options={projectionNames}
          value={prefs.projection}
          onChange={(projection) => onChange({ projection })}
          optionLabel={(projection) => t(`projection.${projection}`)}
          optionIcon={(projection) => projectionIcons[projection]}
        />
        <p className="mt-1 text-xs font-medium text-muted-foreground">{t('style.label')}</p>
        <BaseStyleSwitch
          value={prefs.baseStyle}
          onChange={(baseStyle) => onChange({ baseStyle })}
        />
        <div className="relative mt-1 flex items-center gap-1">
          <p className="text-xs font-medium text-muted-foreground">{t('light.label')}</p>
          {/* Above the label, over the projection: below it the popup may end. */}
          <InfoTip
            label={t('theme.infoLabel')}
            text={t('theme.info')}
            className="inset-x-0 bottom-full mb-1"
          />
        </div>
        <Segmented
          label={t('light.label')}
          options={mapLights}
          // What the imagery shows; the user's choice comes back with the standard style.
          value={imagery ? 'day' : prefs.mapLight}
          onChange={(mapLight) => onChange({ mapLight })}
          optionLabel={(light) => t(`light.${light}`)}
          optionIcon={(light) => lightIcons[light]}
          disabled={imagery}
          className="px-0.5 [&>button]:px-1.5"
        />
        <div className="relative mt-1 flex items-center gap-1">
          <p className="text-xs font-medium text-muted-foreground">{t('palette.label')}</p>
          <InfoTip
            label={t('palette.infoLabel')}
            text={t('palette.info')}
            className="inset-x-0 bottom-full mb-1"
          />
        </div>
        <Segmented
          label={t('palette.label')}
          options={mapPalettes}
          value={imagery ? 'default' : prefs.mapPalette}
          onChange={(mapPalette) => onChange({ mapPalette })}
          optionLabel={(palette) => t(`palette.${palette}`)}
          disabled={imagery}
        />
      </div>
    </MapPopover>
  );
}

/** A square button at the corner of the map that opens a popup of settings below it. */
function MapPopover({
  label,
  icon,
  className,
  children,
}: {
  label: string;
  icon: ReactNode;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={label}
          title={label}
          className={cn(mapButtonClass, className)}
        >
          {icon}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label={label}
        className="flex w-80 flex-col divide-y rounded-2xl text-sm"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
