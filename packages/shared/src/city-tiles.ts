/**
 * Rules of the city vector tiles, shared by the API endpoint, the PMTiles build and the map.
 * The tiles have three layers: one point per city, city boundaries and the outlines of
 * municipalities.
 */
export const cityTileLayers = {
  points: 'city_points',
  boundaries: 'city_boundaries',
  municipalities: 'municipality_outlines',
} as const;

export const cityTileMaxZoom = 12;

/**
 * The parts of a tile that the map asks for on their own, so that a change to the names of the
 * cities does not make it lay out every boundary again: the points, and the areas with the
 * boundaries and the outlines of municipalities.
 */
export const cityTileParts = ['points', 'areas'] as const;
export type CityTilePart = (typeof cityTileParts)[number];

export type SettlementType = 'city' | 'town' | 'village' | 'hamlet';

/** Lowest zoom at which a settlement's point is in the tiles. Smaller settlements appear later. */
export const pointMinZoom: Record<SettlementType, number> = {
  city: 0,
  town: 7,
  village: 9,
  hamlet: 11,
};

/** Lowest zoom at which a settlement's boundary is in the tiles. */
export const boundaryMinZoom: Record<SettlementType, number> = {
  city: 5,
  town: 8,
  village: 10,
  hamlet: 11,
};

/**
 * A boundary at least this wide or tall on the screen is in the tiles before the zoom of its
 * type. It is the width of the smallest marker on the map (radius 7 with its ring, zoomed out to
 * 0.85): a smaller boundary is hidden under any marker, a larger one shows around some.
 */
export const boundaryMinPixels = 15;

/** Web Mercator metres per screen pixel at a zoom, for Mapbox's 512-pixel tiles. */
export function metresPerPixel(zoom: number): number {
  return 40_075_016.686 / (512 * 2 ** zoom);
}

/**
 * The lowest zoom at which a boundary is in the tiles: the zoom of its type, or earlier if it is
 * large enough on the screen (`boundaryMinPixels`). `extentMetres` is the larger side of its
 * box in Web Mercator metres.
 */
export function boundaryZoomFor(type: SettlementType, extentMetres: number): number {
  const bySize = Math.ceil(Math.log2((boundaryMinPixels * metresPerPixel(0)) / extentMetres));
  return Math.max(0, Math.min(boundaryMinZoom[type], bySize));
}

/**
 * Boundaries are simplified once per zoom range instead of on every tile request.
 * The tolerance is in Web Mercator metres, about half a screen pixel at the top zoom of the range.
 * The last level is also drawn when the map zooms in past the tiles, so it keeps nearly all of
 * the source detail: 2 m is about one pixel at zoom 15.
 */
export const boundaryDetailLevels = [
  { minZoom: 0, maxZoom: 7, toleranceMetres: 300 },
  { minZoom: 8, maxZoom: 10, toleranceMetres: 40 },
  { minZoom: 11, maxZoom: cityTileMaxZoom, toleranceMetres: 2 },
] as const;

/**
 * Lowest zoom at which the outlines of municipalities are in the tiles: about where single towns
 * can be told apart. Further out they are so dense that they would cover the map.
 */
export const municipalityMinZoom = 10;

/** The detail levels of `boundaryDetailLevels` that municipality outlines use. */
export const municipalityDetailLevels = boundaryDetailLevels.filter(
  (level) => level.maxZoom >= municipalityMinZoom,
);
