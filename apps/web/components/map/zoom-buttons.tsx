'use client';

import type { Map as MapboxMap } from 'mapbox-gl';
import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { mapButtonGroupClass } from './map-button';

interface ZoomButtonsProps {
  /** Null while the map is being created. */
  map: MapboxMap | null;
  className?: string;
}

/** Zooming in and out as one block of two buttons, in the look of the other map buttons (§6.1). */
export function ZoomButtons({ map, className }: ZoomButtonsProps) {
  const t = useTranslations('workspace');

  return (
    <div role="group" aria-label={t('zoom')} className={cn(mapButtonGroupClass, className)}>
      <ZoomButton label={t('zoomIn')} disabled={!map} onClick={() => map?.zoomIn()}>
        <Plus aria-hidden className="size-4.5" />
      </ZoomButton>
      <ZoomButton label={t('zoomOut')} disabled={!map} onClick={() => map?.zoomOut()}>
        <Minus aria-hidden className="size-4.5" />
      </ZoomButton>
    </div>
  );
}

function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 w-full items-center justify-center transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset disabled:opacity-50 sm:h-10"
    >
      {children}
    </button>
  );
}
