import type { Map as MapboxMap } from 'mapbox-gl';
import { useEffect, type RefObject } from 'react';

/**
 * Marks an element with `data-map-moving` while the map moves. The bars over the map then stop
 * blurring what lies behind them (globals.css): the browser would blur it anew for every frame.
 */
export function useMovingMark(map: MapboxMap | null, element: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const target = element.current;
    if (!map || !target) return;
    const start = () => target.toggleAttribute('data-map-moving', true);
    const end = () => target.toggleAttribute('data-map-moving', false);
    map.on('movestart', start);
    map.on('moveend', end);
    return () => {
      map.off('movestart', start);
      map.off('moveend', end);
      end();
    };
  }, [map, element]);
}
