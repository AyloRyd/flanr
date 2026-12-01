/** Padding of the map on each side, in pixels. */
export interface Padding {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** From this width on the city panel is at the right; below it, it opens from the bottom. */
export const wideScreen = 640;

/** The width of the city panel at the right, with its margins. */
const sidePanel = 428;
/** The share of the height that the city panel takes at most when it opens from the bottom. */
const bottomPanelShare = 0.5;
/** The search bar and the margin above it on narrow screens. */
const topBar = 64;

/**
 * The part of the map that the city panel and the bars cover, for a screen of this size: the
 * right side on wide screens, the bottom and the search bar on narrow ones (FR-MAP-004, §6.1).
 */
export function panelRoom(width: number, height: number): Padding {
  if (width >= wideScreen) return { top: 0, bottom: 0, left: 0, right: sidePanel };
  return { top: topBar, bottom: Math.round(height * bottomPanelShare), left: 0, right: 0 };
}

/**
 * The room a city's boundary is fitted into: the map without the covered part, with a margin so
 * that the boundary does not touch the panel or the edge.
 */
export function fitPadding(width: number, height: number, margin: number): Padding {
  const room = panelRoom(width, height);
  return {
    top: room.top + margin,
    bottom: room.bottom + margin,
    left: room.left + margin,
    right: room.right + margin,
  };
}
