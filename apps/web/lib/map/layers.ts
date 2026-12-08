import {
  boundaryMinZoom,
  cityTileMaxZoom,
  type CapitalStatus,
  type MapCity,
  type SettlementType,
  type UserMap,
  type VisitedMapCity,
} from '@flanr/shared';
import {
  markerClass,
  markerValue,
  markerImageId,
  plannedStyle,
  smallMarker,
  wishlistStyle,
  type MapMode,
  type MarkerImage,
  type MarkerStyle,
} from './markers';

/** What every marker of the user's layers carries; the map draws its image from it. */
export interface MarkerProperties extends MarkerImage {
  cityId: number;
  /** The local name, shown beside the marker. */
  name: string;
  /** Larger places have their name from farther out. */
  population: number | null;
  settlementType: SettlementType;
  /** Named as in the city tiles, so that a capital's name has the same size beside a marker. */
  capital: CapitalStatus;
  /** Higher keys are drawn above lower ones. */
  sortKey: number;
  /** The name of the marker's image on the map (markerImageId). */
  image: string;
  /** For a city that is not visited: the list it is in, which the map shows or hides on its own. */
  list?: UnvisitedList;
}

/** The default lists of cities the user has not visited (BR-004). */
export type UnvisitedList = 'planned' | 'wishlist';

export type MarkerCollection = GeoJSON.FeatureCollection<GeoJSON.Point, MarkerProperties>;

function feature(
  city: MapCity,
  style: MarkerStyle,
  sortKey: number,
  value = '',
): GeoJSON.Feature<GeoJSON.Point, MarkerProperties> {
  return {
    type: 'Feature',
    id: city.cityId,
    geometry: { type: 'Point', coordinates: [city.longitude, city.latitude] },
    properties: {
      cityId: city.cityId,
      name: city.name,
      population: city.population,
      settlementType: city.settlementType,
      capital: city.capitalStatus,
      sortKey,
      image: markerImageId({ ...style, value }),
      value,
      ...style,
    },
  };
}

/**
 * The visited cities of a user, styled for the mode (FR-MAP-005). A higher class is drawn
 * above a lower one: in the population mode larger markers cover smaller ones. With `values`,
 * every marker shows the value of the mode inside, at the same size. With `small`, every marker
 * is a small dot of its colour without a value.
 */
export function visitedLayer(
  mode: MapMode,
  cities: VisitedMapCity[],
  { values = false, small = false }: { values?: boolean; small?: boolean } = {},
): MarkerCollection {
  return {
    type: 'FeatureCollection',
    features: cities.map((city) => {
      const { style, rank } = markerClass(mode, city);
      if (small) return feature(city, smallMarker(style), rank);
      // A sign such as the house of a lived-in city stays in place of the value.
      const value = values && !style.symbol ? markerValue(mode, city) : '';
      return feature(city, style, rank, value);
    }),
  };
}

const unvisitedStyles: Record<UnvisitedList, MarkerStyle> = {
  planned: plannedStyle,
  wishlist: wishlistStyle,
};

/**
 * The cities of the Planned list and the Wishlist of a user, each list in a style of its own and
 * marked with its list, so that the map can show or hide each (FR-MAP-006). A city is in at most
 * one of them (BR-004).
 */
export function unvisitedLayer(
  lists: Pick<UserMap, UnvisitedList>,
  { small = false }: { small?: boolean } = {},
): MarkerCollection {
  const features = (['planned', 'wishlist'] as const).flatMap((list) => {
    const style = small ? smallMarker(unvisitedStyles[list]) : unvisitedStyles[list];
    return lists[list].map((city) => {
      const marker = feature(city, style, 0);
      return { ...marker, properties: { ...marker.properties, list } };
    });
  });
  return { type: 'FeatureCollection', features };
}

/** The user's data for one city of the map, for the preview (FR-MAP-004). */
export type OwnMapData =
  | { kind: 'visited'; visitCount: number; livedIn: boolean; rating: number | null }
  | { kind: 'planned' }
  | { kind: 'wishlist' }
  | { kind: 'none' };

export function ownMapData(map: UserMap, cityId: number): OwnMapData {
  const visited = map.visited.find((city) => city.cityId === cityId);
  if (visited) {
    const { visitCount, livedIn, rating } = visited;
    return { kind: 'visited', visitCount, livedIn, rating };
  }
  if (map.planned.some((city) => city.cityId === cityId)) return { kind: 'planned' };
  if (map.wishlist.some((city) => city.cityId === cityId)) return { kind: 'wishlist' };
  return { kind: 'none' };
}

/** Below this zoom even the boundary of a large city is too small to see. */
const minSelectionZoom = 9;

/**
 * The zoom the map moves to when a city is selected further out, so that its highlighted
 * boundary can be seen (FR-MAP-004). The tiles carry boundaries only from a zoom on (FR-MAP-003).
 */
export function boundaryZoom(type: SettlementType): number {
  return Math.min(Math.max(boundaryMinZoom[type] + 1, minSelectionZoom), cityTileMaxZoom);
}

export type Bounds = [[number, number], [number, number]];

/** The box around the positions, given as [longitude, latitude]; null without positions. */
export function boundsOf(positions: readonly (readonly number[])[]): Bounds | null {
  if (positions.length === 0) return null;
  let [west, south, east, north] = [180, 90, -180, -90];
  for (const [longitude = 0, latitude = 0] of positions) {
    west = Math.min(west, longitude);
    east = Math.max(east, longitude);
    south = Math.min(south, latitude);
    north = Math.max(north, latitude);
  }
  return [
    [west, south],
    [east, north],
  ];
}

export const positionOf = (city: MapCity): [number, number] => [city.longitude, city.latitude];

/** What the map of a city page draws: the boundary, or the centre for a city without one. */
export interface CityShape {
  features: GeoJSON.FeatureCollection;
  view: { bounds: Bounds; maxZoom: number } | { center: [number, number]; zoom: number };
}

/**
 * The shape of a city for the map of its page (FR-CITY-001). A city mapped as a point only is
 * shown as a point (OI-003).
 */
export function cityShape(city: {
  centre: { longitude: number; latitude: number };
  boundary: GeoJSON.MultiPolygon | null;
}): CityShape {
  const centre: [number, number] = [city.centre.longitude, city.centre.latitude];
  const bounds = city.boundary ? boundsOf(city.boundary.coordinates.flat(2)) : null;
  if (!city.boundary || !bounds) {
    return {
      features: {
        type: 'FeatureCollection',
        features: [
          { type: 'Feature', geometry: { type: 'Point', coordinates: centre }, properties: {} },
        ],
      },
      view: { center: centre, zoom: 11 },
    };
  }
  return {
    features: {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', geometry: city.boundary, properties: {} }],
    },
    view: { bounds, maxZoom: 13 },
  };
}

/** Twice the area of a ring, positive when it runs counter-clockwise. */
function signedArea(ring: readonly (readonly number[])[]): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1 = 0, y1 = 0] = ring[j] ?? [];
    const [x2 = 0, y2 = 0] = ring[i] ?? [];
    sum += (x1 - x2) * (y1 + y2);
  }
  return sum;
}

function windCounterClockwise(ring: number[][], counterClockwise: boolean): number[][] {
  return signedArea(ring) > 0 === counterClockwise ? ring : [...ring].reverse();
}

/** The whole world, as far north and south as the Mercator map goes. */
const worldRing = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
];

/**
 * The world with the city cut out of it, for the haze around a selected city (FR-MAP-004).
 * The outer edge of each part of the city is a hole; the holes inside the city are left out,
 * so that the whole city stays clear. Holes run against the outer ring, as the map needs to
 * tell them apart.
 */
export function hazeAround(boundary: GeoJSON.MultiPolygon): GeoJSON.Polygon {
  const holes = boundary.coordinates.flatMap(([outer]) =>
    outer ? [windCounterClockwise(outer, false)] : [],
  );
  return { type: 'Polygon', coordinates: [worldRing, ...holes] };
}
