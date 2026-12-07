'use client';

import type { Map as MapboxMap } from 'mapbox-gl';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NorthButtonProps {
  map: MapboxMap | null;
  className?: string;
}

/**
 * A compass whose red needle points north as the map is turned; a click turns the map back to
 * north up and looks straight down again (§6.1).
 */
export function NorthButton({ map, className }: NorthButtonProps) {
  const t = useTranslations('workspace');
  const [bearing, setBearing] = useState(0);

  useEffect(() => {
    if (!map) return;
    const update = () => setBearing(map.getBearing());
    update();
    map.on('rotate', update);
    return () => {
      map.off('rotate', update);
    };
  }, [map]);

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t('north')}
      title={t('north')}
      disabled={!map}
      onClick={() => map?.easeTo({ bearing: 0, pitch: 0 })}
      // Opaque in both themes, as the map settings button above it.
      className={cn(
        'size-10 rounded-xl sm:size-11 bg-background shadow-md dark:bg-background dark:hover:bg-muted dark:border-border',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="size-6 sm:size-6.5"
        style={{ transform: `rotate(${-bearing}deg)` }}
      >
        <path d="M12 2 16 12H8Z" className="fill-red-500" />
        <path d="M12 22 8 12h8Z" className="fill-muted-foreground" />
      </svg>
    </Button>
  );
}
