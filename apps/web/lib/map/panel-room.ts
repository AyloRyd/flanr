/** Padding of the map on each side, in pixels. */
export interface Padding {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** A box over the map, in pixels from the map's top left corner. */
export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** Marks the bars and buttons over the map that a city must not lie behind (§6.1). */
export const mapOverlay = { 'data-map-overlay': '' } as const;
export const mapOverlaySelector = '[data-map-overlay]';

/** From this width on the city panel is at the right; below it, it opens from the bottom. */
export const wideScreen = 640;

/** The width of the city panel at the right, with its margins. */
const sidePanel = 428;
/** The share of the height that the city panel takes at most when it opens from the bottom. */
const bottomPanelShare = 0.5;

const sides = ['top', 'bottom', 'left', 'right'] as const;

/**
 * The part of the map that the city panel covers once it is open, for a map of this size: the
 * right side on wide screens, the bottom on narrow ones (FR-MAP-004). It counts before the
 * panel is drawn, as the map moves while it opens.
 */
export function panelRoom(width: number, height: number): Padding {
  if (width >= wideScreen) return { top: 0, bottom: 0, left: 0, right: sidePanel };
  return { top: 0, bottom: Math.round(height * bottomPanelShare), left: 0, right: 0 };
}

/**
 * The room that the city panel and the bars and buttons over the map cover (§6.1). Each box is
 * kept out of the map from the side that costs the least of what is still free: a search bar
 * across the top from the top, a column of buttons at the right from the right. So the rule
 * holds whatever the bars look like.
 */
export function coveredRoom(width: number, height: number, overlays: Box[]): Padding {
  const room = panelRoom(width, height);
  for (const box of overlays) {
    const needed: Padding = {
      top: box.bottom,
      bottom: height - box.top,
      left: box.right,
      right: width - box.left,
    };
    const freeWidth = width - room.left - room.right;
    const freeHeight = height - room.top - room.bottom;
    const cost = (side: (typeof sides)[number]) =>
      Math.max(0, needed[side] - room[side]) *
      (side === 'top' || side === 'bottom' ? freeWidth : freeHeight);
    const cheapest = sides.reduce((best, side) => (cost(side) < cost(best) ? side : best));
    room[cheapest] = Math.max(room[cheapest], Math.round(needed[cheapest]));
  }
  return room;
}

/**
 * The room a city's boundary is fitted into: the map without the covered part, with a margin so
 * that the boundary does not touch the panel, the bars or the edge.
 */
export function fitPadding(
  width: number,
  height: number,
  margin: number,
  overlays: Box[],
): Padding {
  const room = coveredRoom(width, height, overlays);
  return {
    top: room.top + margin,
    bottom: room.bottom + margin,
    left: room.left + margin,
    right: room.right + margin,
  };
}
