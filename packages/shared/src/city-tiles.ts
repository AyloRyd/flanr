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
 * Lowest zoom at which the outlines of municipalities are in the tiles. Further out they are so
 * dense that they would cover the map.
 */
export const municipalityMinZoom = 8;

/** The detail levels of `boundaryDetailLevels` that municipality outlines use. */
export const municipalityDetailLevels = boundaryDetailLevels.filter(
  (level) => level.maxZoom >= municipalityMinZoom,
);
