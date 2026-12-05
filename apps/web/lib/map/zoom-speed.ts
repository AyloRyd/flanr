import type { Map as MapboxMap } from 'mapbox-gl';

/**
 * Above this speed the city tiles of the new zoom arrive after the map gets there, and for a
 * moment the map shows the many small places of the detailed tiles it came from. Measured on
 * a desktop with a mouse wheel: the cluster appears from about 5 levels a second.
 */
export const maxWheelZoomSpeed = 4;

/** The span over which the speed is measured, in milliseconds. */
const speedWindow = 150;

export interface ZoomSample {
  /** Milliseconds, as performance.now() gives them. */
  time: number;
  zoom: number;
}

/** How fast the zoom changed over the samples, in levels a second. */
export function zoomSpeed(samples: readonly ZoomSample[]): number {
  const first = samples[0];
  const last = samples.at(-1);
  if (!first || !last || last.time - first.time < 16) return 0;
  return Math.abs(last.zoom - first.zoom) / ((last.time - first.time) / 1000);
}

/** Keeps only the samples of the last window. */
export function recentSamples(samples: ZoomSample[], now: number): ZoomSample[] {
  return samples.filter((sample) => now - sample.time <= speedWindow);
}

/**
 * Lets the mouse wheel zoom no faster than `maxWheelZoomSpeed` (FR-MAP-003): while the map is
 * already zooming that fast, further wheel steps are dropped. A slower wheel is not changed.
 * Returns a function that removes the limit.
 */
export function limitWheelZoomSpeed(map: MapboxMap, maxSpeed = maxWheelZoomSpeed): () => void {
  let samples: ZoomSample[] = [];
  const onZoom = () => {
    const now = performance.now();
    samples = recentSamples([...samples, { time: now, zoom: map.getZoom() }], now);
  };
  // Before Mapbox's own handler, which listens on an element inside the container.
  const onWheel = (event: WheelEvent) => {
    samples = recentSamples(samples, performance.now());
    if (zoomSpeed(samples) < maxSpeed) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  const container = map.getContainer();
  map.on('zoom', onZoom);
  container.addEventListener('wheel', onWheel, { capture: true, passive: false });
  return () => {
    map.off('zoom', onZoom);
    container.removeEventListener('wheel', onWheel, { capture: true });
  };
}
