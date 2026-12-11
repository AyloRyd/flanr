/**
 * How the markers and the ring around the selected city grow with the zoom: the scale of the
 * markers and the radius of the ring in pixels.
 */
export const zoomStops = [
  { zoom: 2, scale: 0.85, ring: 19 },
  { zoom: 8, scale: 1, ring: 22 },
  { zoom: 14, scale: 1.3, ring: 27 },
] as const;

/** How much the map scales the markers at a zoom, as the layers of the markers do. */
export function markerScaleAt(zoom: number): number {
  return zoomStopAt(zoom).scale;
}

/** The scale of the markers and the radius of the ring at a zoom, between the `zoomStops`. */
export function zoomStopAt(zoom: number): { scale: number; ring: number } {
  const first = zoomStops[0];
  const last = zoomStops[zoomStops.length - 1] ?? first;
  if (zoom <= first.zoom) return first;
  if (zoom >= last.zoom) return last;
  const upper = zoomStops.findIndex((stop) => stop.zoom >= zoom);
  const [from, to] = [zoomStops[upper - 1] ?? first, zoomStops[upper] ?? last];
  const part = (zoom - from.zoom) / (to.zoom - from.zoom);
  return {
    scale: from.scale + part * (to.scale - from.scale),
    ring: from.ring + part * (to.ring - from.ring),
  };
}
