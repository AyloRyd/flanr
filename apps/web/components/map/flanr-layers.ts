import {
  boundaryMinZoom,
  cityTileLayers,
  cityTileMaxZoom,
  municipalityMinZoom,
  type CityTilePart,
  type SettlementType,
} from '@flanr/shared';
import type {
  ExpressionSpecification,
  GeoJSONSource,
  Map as MapboxMap,
  VectorSourceSpecification,
} from 'mapbox-gl';
import {
  addCityDot,
  addMarkerImages,
  capitalDotImage,
  cityDotImage,
} from '@/components/map/marker-images';
import { basemapId, imageryOption } from '@/lib/map/base-styles';
import { zoomStopAt, zoomStops } from '@/lib/map/marker-scale';
import { hazeAround, type MarkerCollection, type UnvisitedList } from '@/lib/map/layers';

/**
 * Flanr's own layers on top of the base map (FR-MAP-003): the city tiles of the API, the
 * user's cities and the highlight of the selected city. Every function can run again after a
 * change of the base style, which removes all of them.
 */

/**
 * The city tiles reach the map as three sources. A change to a layer makes Mapbox lay out all
 * layers of its source again, so the names, the areas of all cities and the few boundaries that
 * are shown do not hold each other up.
 */
export const citySourceId = 'flanr-cities';
const areaSourceId = 'flanr-city-areas';
const boundarySourceId = 'flanr-city-boundaries';
export const layerIds = {
  municipalities: 'flanr-municipality-outlines',
  /** The areas of all cities, never drawn: a click or the pointer inside one finds the city. */
  cityAreas: 'flanr-city-areas',
  boundaryFill: 'flanr-city-boundary-fill',
  boundaryLine: 'flanr-city-boundary-line',
  boundaryCasing: 'flanr-city-boundary-casing',
  cityPoints: 'flanr-city-points',
  cityLabels: 'flanr-city-labels',
  visitedNames: 'flanr-visited-names',
  unvisitedNames: 'flanr-unvisited-names',
  visited: 'flanr-visited',
  /** The cities of the Planned list and the Wishlist, in one layer filtered by list. */
  unvisited: 'flanr-unvisited',
  selection: 'flanr-selection',
  haze: 'flanr-haze',
} as const;

const highlight = '#111827';
const casing = '#ffffff';

/** Keeps the colours of Flanr's layers as they are under the day and night of the base map. */
const emissive = 1;

const selected: ExpressionSpecification = ['boolean', ['feature-state', 'selected'], false];

/** The city tiles of the API, or the part of them that a source needs. */
function cityTiles(part: CityTilePart): VectorSourceSpecification {
  return {
    type: 'vector',
    tiles: [`${window.location.origin}/tiles/cities/{z}/{x}/{y}.mvt?part=${part}`],
    maxzoom: cityTileMaxZoom,
  };
}

/** All cities of Flanr from the API's vector tiles, and their boundaries for the highlight. */
export function addCityTiles(map: MapboxMap): void {
  if (map.getSource(citySourceId)) return;
  map.addSource(citySourceId, cityTiles('points'));
  map.addSource(areaSourceId, cityTiles('areas'));
  map.addSource(boundarySourceId, cityTiles('areas'));
  addMunicipalityOutlines(map);
  map.addLayer({
    id: layerIds.cityAreas,
    type: 'fill',
    source: areaSourceId,
    'source-layer': cityTileLayers.boundaries,
    minzoom: Math.min(...Object.values(boundaryMinZoom)),
    filter: selectableAreas,
    // Mapbox does not draw a layer whose opacity is plainly 0, but still finds its features. An
    // opacity by feature would draw every boundary in view, a million points of them.
    paint: { 'fill-opacity': 0 },
  });
  const boundaries = {
    source: boundarySourceId,
    'source-layer': cityTileLayers.boundaries,
    // Until showBoundaries names the cities.
    layout: { visibility: 'none' },
  } as const;
  map.addLayer({
    id: layerIds.boundaryFill,
    type: 'fill',
    ...boundaries,
    paint: {
      'fill-color': highlight,
      'fill-opacity': 0.12,
      'fill-emissive-strength': emissive,
    },
  });
  map.addLayer({
    id: layerIds.boundaryCasing,
    type: 'line',
    ...boundaries,
    paint: {
      'line-color': casing,
      'line-width': 5,
      'line-opacity': 0.9,
      'line-emissive-strength': emissive,
    },
  });
  map.addLayer({
    id: layerIds.boundaryLine,
    type: 'line',
    ...boundaries,
    paint: {
      'line-color': highlight,
      'line-width': 2.5,
      'line-emissive-strength': emissive,
    },
  });
  map.addLayer({
    id: layerIds.cityPoints,
    type: 'circle',
    source: citySourceId,
    'source-layer': cityTileLayers.points,
    minzoom: 3,
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 1.5, 8, 3, 12, 4],
      // White with a dark ring, as the dots beside the names.
      'circle-color': '#ffffff',
      'circle-stroke-color': highlight,
      'circle-stroke-width': 0.75,
      'circle-emissive-strength': emissive,
    },
  });
}

/**
 * The areas that select their city: from the zoom of its settlement type on. The tiles have large
 * boundaries earlier, but only to be outlined: a click in the empty land of a far-out map would
 * otherwise pick a village.
 */
const selectableAreas: ExpressionSpecification = [
  'step',
  ['zoom'],
  false,
  ...[...new Set(Object.values(boundaryMinZoom))]
    .sort((a, b) => a - b)
    .flatMap((zoom) => [
      zoom,
      [
        'in',
        ['get', 'type'],
        [
          'literal',
          (Object.keys(boundaryMinZoom) as SettlementType[]).filter(
            (type) => boundaryMinZoom[type] <= zoom,
          ),
        ],
      ],
    ]),
] as ExpressionSpecification;

/**
 * Thin, pale outlines of municipalities (FR-MAP-001), a little lighter than the land at night and
 * a little darker by day. They lie under the roads and the boundaries of regions and countries of
 * the base map, which stay visible on top. The colour is opaque: a neighbour's outline on the
 * same edge must not make the edge darker.
 */
function addMunicipalityOutlines(map: MapboxMap): void {
  map.addLayer({
    id: layerIds.municipalities,
    type: 'line',
    source: areaSourceId,
    'source-layer': cityTileLayers.municipalities,
    minzoom: municipalityMinZoom,
    slot: 'bottom',
    paint: {
      'line-color': [
        'match',
        ['config', 'lightPreset', basemapId],
        ['dusk', 'night'],
        'hsl(215, 12%, 36%)',
        'hsl(220, 8%, 66%)',
      ],
      'line-width': ['interpolate', ['linear'], ['zoom'], municipalityMinZoom, 0.5, 12, 1],
      'line-opacity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        municipalityMinZoom,
        0,
        municipalityMinZoom + 0.5,
        1,
      ],
      'line-emissive-strength': emissive,
    },
  });
}

const ringStroke = 3;

/** Markers grow a little with the zoom around the size of their style. */
const markerScale = [
  'interpolate',
  ['linear'],
  ['zoom'],
  ...zoomStops.flatMap(({ zoom, scale }) => [zoom, scale]),
] as ExpressionSpecification;

/**
 * The user's visited cities in the style of the mode (FR-MAP-005). Each marker is one image
 * with its value inside, so that a marker of a higher class covers a lower one completely.
 */
export function addVisitedLayer(map: MapboxMap, data: MarkerCollection): void {
  addMarkerImages(
    map,
    data.features.map((marker) => marker.properties),
  );
  setSourceData(map, layerIds.visited, data);
  if (map.getLayer(layerIds.visited)) return;
  map.addLayer({
    id: layerIds.visited,
    type: 'symbol',
    source: layerIds.visited,
    layout: {
      'icon-image': ['get', 'image'],
      'icon-size': markerScale,
      'icon-allow-overlap': true,
      // City names make way for the markers (addCityLabels).
      'icon-ignore-placement': false,
      'icon-padding': 0,
      'symbol-sort-key': ['get', 'sortKey'],
    },
    paint: {
      'icon-emissive-strength': emissive,
      // The same opacity either way. Mapbox 3.34 throws when a source with a feature state (the
      // selected city, for the name beside its marker) gets a new image and one of its symbol
      // layers does not depend on the state; a new value or mode adds marker images.
      'icon-opacity': ['case', selected, 1, 1],
    },
  });
}

/** Which of the lists of cities the user has not visited the map shows (FR-MAP-006). */
export type ShownUnvisited = Record<UnvisitedList, boolean>;

/**
 * The cities of the Planned list and the Wishlist as white markers with a black ring and a bookmark
 * or a heart, below the visited ones (FR-MAP-006). The two lists share a layer, so that they
 * share the room, the names and the clicks of their markers; a filter shows each on its own.
 */
export function addUnvisitedLayer(
  map: MapboxMap,
  data: MarkerCollection,
  shown: ShownUnvisited,
): void {
  addMarkerImages(
    map,
    data.features.map((marker) => marker.properties),
  );
  setSourceData(map, layerIds.unvisited, data);
  if (!map.getLayer(layerIds.unvisited)) {
    // Below the visited cities: a city is never in two default lists (BR-004).
    map.addLayer(
      {
        id: layerIds.unvisited,
        type: 'symbol',
        source: layerIds.unvisited,
        layout: {
          'icon-image': ['get', 'image'],
          'icon-size': markerScale,
          'icon-allow-overlap': true,
          'icon-ignore-placement': false,
          'icon-padding': 0,
        },
        paint: {
          'icon-emissive-strength': emissive,
          // As in the visited layer: Mapbox needs a symbol layer of a source with a feature
          // state to depend on it.
          'icon-opacity': ['case', selected, 1, 1],
        },
      },
      map.getLayer(layerIds.visited) ? layerIds.visited : undefined,
    );
  }
  const lists = (Object.keys(shown) as UnvisitedList[]).filter((list) => shown[list]);
  const filter: ExpressionSpecification = ['in', ['get', 'list'], ['literal', lists]];
  for (const id of [layerIds.unvisited, layerIds.unvisitedNames]) {
    if (!map.getLayer(id)) continue;
    map.setFilter(id, filter);
    map.setLayoutProperty(id, 'visibility', lists.length > 0 ? 'visible' : 'none');
  }
}

/** A ring around the selected city, which also shows a city without a boundary (FR-MAP-004). */
export function addSelectionLayer(map: MapboxMap, position: [number, number] | null): void {
  setSourceData(map, layerIds.selection, {
    type: 'FeatureCollection',
    features: position
      ? [{ type: 'Feature', geometry: { type: 'Point', coordinates: position }, properties: {} }]
      : [],
  });
  const visibility = position ? 'visible' : 'none';
  if (map.getLayer(layerIds.selection)) {
    map.setLayoutProperty(layerIds.selection, 'visibility', visibility);
    return;
  }
  map.addLayer({
    id: layerIds.selection,
    type: 'circle',
    source: layerIds.selection,
    // Mapbox keeps tiles for every source with a visible layer, also for an empty one.
    layout: { visibility },
    paint: {
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        ...zoomStops.flatMap(({ zoom, ring }) => [zoom, ring]),
      ],
      'circle-opacity': 0,
      'circle-stroke-color': highlight,
      'circle-stroke-width': ringStroke,
      'circle-emissive-strength': emissive,
    },
  });
}

/**
 * A white haze over everything around the selected city's boundary (FR-MAP-004). It lies under
 * Flanr's own layers, so that the markers of other cities stay clear, and fades out as the map
 * zooms out, until about two neighbouring cities fit on the screen.
 */
export function addHazeLayer(map: MapboxMap, boundary: GeoJSON.MultiPolygon | null): void {
  setSourceData(map, layerIds.haze, {
    type: 'FeatureCollection',
    features: boundary ? [{ type: 'Feature', geometry: hazeAround(boundary), properties: {} }] : [],
  });
  const visibility = boundary ? 'visible' : 'none';
  if (map.getLayer(layerIds.haze)) {
    map.setLayoutProperty(layerIds.haze, 'visibility', visibility);
    return;
  }
  const below = map.getLayer(layerIds.cityAreas) ? layerIds.cityAreas : undefined;
  map.addLayer(
    {
      id: layerIds.haze,
      type: 'fill',
      source: layerIds.haze,
      layout: { visibility },
      paint: {
        'fill-color': '#ffffff',
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9.5, 0, 10.5, 0.25],
        'fill-emissive-strength': emissive,
      },
    },
    below,
  );
}

/** Highlights the name of the selected city, or none (FR-MAP-004). */
export function selectName(map: MapboxMap, cityId: number | null, previous: number | null) {
  if (!map.getSource(citySourceId)) return;
  const target = { source: citySourceId, sourceLayer: cityTileLayers.points };
  if (previous !== null) map.setFeatureState({ ...target, id: previous }, { selected: false });
  if (cityId !== null) map.setFeatureState({ ...target, id: cityId }, { selected: true });
  // The name beside the city's marker.
  for (const source of [layerIds.visited, layerIds.unvisited]) {
    if (!map.getSource(source)) continue;
    if (previous !== null) map.setFeatureState({ source, id: previous }, { selected: false });
    if (cityId !== null) map.setFeatureState({ source, id: cityId }, { selected: true });
  }
  moveNamesOffRing(map, cityId);
}

/** Moves the selected city's name beyond the ring around it. */
function moveNamesOffRing(map: MapboxMap, cityId: number | null): void {
  const offsets = [
    { id: layerIds.cityLabels, offset: dotNameOffset(cityId) },
    { id: layerIds.visitedNames, offset: markerNameOffset(cityId) },
    { id: layerIds.unvisitedNames, offset: markerNameOffset(cityId) },
  ];
  for (const { id, offset } of offsets) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'text-radial-offset', offset);
  }
}

/**
 * Shows the boundaries of these cities and of no others (FR-MAP-004): the selected city and the
 * user's outlined ones. The layers hold nothing but these boundaries, and without any their
 * source loads no tiles.
 */
export function showBoundaries(map: MapboxMap, cityIds: number[]): void {
  const visibility = cityIds.length > 0 ? 'visible' : 'none';
  for (const id of [layerIds.boundaryFill, layerIds.boundaryCasing, layerIds.boundaryLine]) {
    if (!map.getLayer(id)) continue;
    if (cityIds.length > 0) map.setFilter(id, isOneOf(cityIds, true, false));
    map.setLayoutProperty(id, 'visibility', visibility);
  }
}

/** One value for the features with one of these IDs, of which there is at least one, else another. */
function isOneOf(
  ids: number[],
  value: ExpressionSpecification | string | boolean,
  otherwise: ExpressionSpecification | string | boolean,
): ExpressionSpecification {
  // Mapbox takes every ID once only.
  return ['match', ['id'], [...new Set(ids)], value, otherwise];
}

function setSourceData(map: MapboxMap, id: string, data: GeoJSON.FeatureCollection): void {
  const source = map.getSource<GeoJSONSource>(id);
  if (source) source.setData(data);
  else map.addSource(id, { type: 'geojson', data });
}

/** The layers a click looks in for a city, the topmost first. */
export const clickableLayers = [
  layerIds.visitedNames,
  layerIds.unvisitedNames,
  layerIds.visited,
  layerIds.unvisited,
  layerIds.cityLabels,
  layerIds.cityPoints,
  layerIds.cityAreas,
];

const population: ExpressionSpecification = ['coalesce', ['get', 'population'], 0];
const capital: ExpressionSpecification = ['get', 'capital'];

/**
 * The tiers of city names, as common map services have them, so that a large city stands out
 * from the towns around it at a glance: each tier from its least number of people has its own
 * size at each zoom of `nameZooms`, weight and colour. Capitals of countries count as the largest
 * cities, capitals of regions at least as medium ones.
 */
const nameTiers = [
  { least: 0, sizes: [7.5, 8, 11.5, 12.5], weight: 'Regular', farWeight: 'Regular', muted: true },
  {
    least: 100_000,
    sizes: [9.5, 10.5, 15, 16.5],
    weight: 'Medium',
    farWeight: 'Medium',
    muted: false,
  },
  {
    least: 250_000,
    sizes: [10.5, 11.5, 17, 19],
    weight: 'Bold',
    farWeight: 'Medium',
    muted: false,
  },
  {
    least: 1_000_000,
    sizes: [11.5, 12.75, 18.5, 21],
    weight: 'Bold',
    farWeight: 'Medium',
    muted: false,
  },
] as const;

/**
 * The zooms of the sizes in `nameTiers`. Zoomed out to countries and continents the names are a
 * quarter smaller than closer in, so that bold capitals do not crowd the map; from zoom 8 on they
 * have their full size.
 */
const nameZooms = [2, 5, 8, 14] as const;

/** The number of people a city's name is ranked by: more for capitals, as above. */
const rankedPopulation: ExpressionSpecification = [
  'match',
  capital,
  'national',
  ['max', population, 1_000_000],
  'regional',
  ['max', population, 100_000],
  population,
];

/** A value for each tier of names, chosen by the city's ranked population. */
function byTier<T>(value: (tier: (typeof nameTiers)[number]) => T): ExpressionSpecification {
  const [first, ...rest] = nameTiers;
  return [
    'step',
    rankedPopulation,
    value(first),
    ...rest.flatMap((tier) => [tier.least, value(tier)]),
  ] as ExpressionSpecification;
}

/** The size of a city's name at the zoom of `nameZooms[stop]`. */
const labelSizeAt = (stop: number) => byTier((tier) => tier.sizes[stop] ?? tier.sizes[0]);

/** The size of a city's name: larger for its tier, and growing as the map zooms in. */
const labelSize: ExpressionSpecification = [
  'interpolate',
  ['linear'],
  ['zoom'],
  ...nameZooms.flatMap((zoom, index) => [zoom, labelSizeAt(index)]),
] as ExpressionSpecification;

/** The font of Mapbox's Standard style in a weight, with one that has all scripts. */
const fontOf = (weight: string) => [
  'literal',
  [`DIN Pro ${weight}`, `Arial Unicode MS ${weight === 'Bold' ? 'Bold' : 'Regular'}`],
];

/**
 * The font of a city's name in the weight of its tier. Where whole countries are in view, before
 * `boldNamesZoom`, no city is bolder than medium, so that the bold names of the countries stand
 * above them.
 */
const boldNamesZoom = 8;
const labelFont: ExpressionSpecification = [
  'step',
  ['zoom'],
  byTier((tier) => fontOf(tier.farWeight)),
  boldNamesZoom,
  byTier((tier) => fontOf(tier.weight)),
];

/**
 * Which cities have a name at a zoom: zoomed out only capitals of countries and large cities,
 * closer in also capitals of regions and ever smaller places, and every place from zoom 10.
 * Fewer names are easier to read and quicker to draw.
 */
/**
 * An expression by zoom for which cities have a name: zoomed out only the important ones, closer
 * in ever smaller places, all from zoom 10. `at` gets the least number of people at a zoom and
 * whether it is the farthest zoom, where only capitals of countries count.
 */
function byZoom(
  at: (people: number, farthest: boolean) => ExpressionSpecification | boolean,
): ExpressionSpecification {
  const people = [200_000, 100_000, 50_000, 20_000, 5_000, 1_000];
  return [
    'step',
    ['zoom'],
    at(500_000, true),
    ...people.flatMap((least, index) => [4 + index, at(least, false)]),
    10,
    at(0, false),
  ] as ExpressionSpecification;
}

const labelFilter = byZoom((people, farthest) =>
  people === 0
    ? true
    : [
        'any',
        ['==', capital, 'national'],
        ['==', capital, farthest ? 'national' : 'regional'],
        ['>=', population, people],
      ],
);

/** The name beside a marker, by the same rule as the names of the tiles. */
const markerText = byZoom((people, farthest) =>
  people === 0
    ? ['get', 'name']
    : [
        'case',
        [
          'any',
          ['==', capital, 'national'],
          ['==', capital, farthest ? 'national' : 'regional'],
          ['>=', population, people],
        ],
        ['get', 'name'],
        '',
      ],
);

/**
 * Which names are placed first where they would collide: capitals of countries, then of
 * regions, then by the number of people. Mapbox places lower keys first.
 */
const labelRank: ExpressionSpecification = [
  '-',
  0,
  ['+', population, ['match', capital, 'national', 2e9, 'regional', 1e9, 0]],
];

/** How far a name's text starts beyond the edge of its dot or marker, in pixels. */
const nameGap = 16;
/** The radius of the dot beside a name, in pixels. */
const dotRadius = 3.5;
/** How far Mapbox draws a name's text beyond its offset, in pixels, as measured on the map. */
const textLead = 1;

/**
 * The offset of a name, in ems, so that its text starts `nameGap` beyond the `edge` of its dot or
 * marker (in pixels at a scale of the markers), or beyond the ring around the selected city.
 * Mapbox does not let the state of a feature move a name, so the selected city is part of the
 * expression.
 */
function nameOffset(
  selectedId: number | null,
  edge: (scale: number) => ExpressionSpecification | number,
): ExpressionSpecification {
  const at = (zoom: number, index: number): ExpressionSpecification => {
    const { scale, ring } = zoomStopAt(zoom);
    const beyond: ExpressionSpecification = [
      'case',
      ['==', ['id'], selectedId ?? -1],
      ['max', edge(scale), ring + ringStroke],
      edge(scale),
    ];
    return ['/', ['max', 0, ['+', beyond, nameGap - textLead]], labelSizeAt(index)];
  };
  return [
    'interpolate',
    ['linear'],
    ['zoom'],
    ...nameZooms.flatMap((zoom, index) => [zoom, at(zoom, index)]),
  ] as ExpressionSpecification;
}

/** The outer radius of a marker at a scale, in pixels. */
const markerEdge = (scale: number): ExpressionSpecification => [
  '*',
  ['+', ['get', 'radius'], ['get', 'strokeWidth']],
  scale,
];
const dotNameOffset = (selectedId: number | null) => nameOffset(selectedId, () => dotRadius);
const markerNameOffset = (selectedId: number | null) => nameOffset(selectedId, markerEdge);

/**
 * Flanr's names of the cities from the tiles, which the user clicks to select a city
 * (FR-MAP-003). They lie below the user's markers and make way for them: a name that would
 * overlap a marker is left out, as are names that would overlap a larger place's. The cities
 * with a marker (`marked`) have their names beside the marker instead (addMarkerNames).
 */
export function addCityLabels(map: MapboxMap, marked: number[]): void {
  addMarkerNames(map);
  if (map.getLayer(layerIds.cityLabels)) {
    setMarkedCities(map, marked);
    return;
  }
  addCityDot(map);
  const below = [
    layerIds.unvisitedNames,
    layerIds.visitedNames,
    layerIds.unvisited,
    layerIds.visited,
  ].find((id) => map.getLayer(id));
  map.addLayer(
    {
      id: layerIds.cityLabels,
      type: 'symbol',
      source: citySourceId,
      'source-layer': cityTileLayers.points,
      minzoom: 2,
      filter: labelFilter,
      layout: {
        'text-field': labelText(marked),
        'text-font': labelFont,
        'text-size': labelSize,
        // Right of the dot, as on common map services. A name without room there is left out:
        // Mapbox draws names with a choice of sides apart from their dots on the globe.
        'text-anchor': 'left',
        'text-justify': 'left',
        'text-radial-offset': dotNameOffset(null),
        // A dot where the city is, as on common map services; capitals of countries have a
        // black dot in it. A name and its dot are shown together or not at all.
        'icon-image': ['match', capital, 'national', capitalDotImage, cityDotImage],
        'icon-size': ['match', capital, 'national', 1.3, 1],
        // Room around each name, so that about a third as many fit as names alone would need.
        'text-padding': 18,
        'text-max-width': 8,
        'symbol-sort-key': labelRank,
      },
      paint: {
        ...nameColors,
        'text-halo-width': 1.5,
        'text-emissive-strength': emissive,
        'icon-emissive-strength': emissive,
      },
    },
    below,
  );
}

/**
 * The names of the cities with a marker, just beside the marker. They are layers of their own
 * below the markers, so that every marker keeps its room and a name that does not fit is left
 * out; larger places keep theirs first. A name in the layer of the tiles would keep the room for
 * the thinning, which its own marker never leaves, so these thin out by population instead.
 */
function addMarkerNames(map: MapboxMap): void {
  const names = [
    { id: layerIds.visitedNames, source: layerIds.visited },
    { id: layerIds.unvisitedNames, source: layerIds.unvisited },
  ];
  for (const { id, source } of names) {
    if (map.getLayer(id) || !map.getLayer(source)) continue;
    const above = map.getLayer(layerIds.visitedNames) ? layerIds.visitedNames : undefined;
    const below =
      above ?? [layerIds.unvisited, layerIds.visited].find((layer) => map.getLayer(layer));
    map.addLayer(
      {
        id,
        type: 'symbol',
        source,
        layout: {
          'text-field': markerText,
          'text-font': labelFont,
          'text-size': labelSize,
          'text-anchor': 'left',
          'text-justify': 'left',
          'text-radial-offset': markerNameOffset(null),
          'text-max-width': 8,
          // Little room around the name, which would reach into its own marker.
          'text-padding': 2,
          'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'population'], 0]],
          visibility: map.getLayoutProperty(source, 'visibility') ?? 'visible',
        },
        paint: {
          ...nameColors,
          'text-halo-width': 1.5,
          'text-emissive-strength': emissive,
        },
      },
      below,
    );
  }
}

/**
 * A colour of the names in one of their two modes: dark on a light map, and light on the map at
 * dusk or night and on the satellite imagery. Read by Mapbox from the map's own configuration,
 * so it changes in the same frame as the map, and not a moment after it.
 */
function byMode(light: string, dark: string): ExpressionSpecification {
  return [
    'case',
    ['config', imageryOption, basemapId],
    dark,
    ['match', ['config', 'lightPreset', basemapId], ['dusk', 'night'], dark, light],
  ];
}

/**
 * The names are black with a white halo, or white with a black halo. The names of small places
 * are a little paler in both modes, so that larger ones lead the eye. The selected city is
 * amber, to stand apart.
 */
const nameColors = {
  'text-color': [
    'case',
    selected,
    byMode('#b45309', '#fbbf24'),
    byTier((tier) => (tier.muted ? byMode('#4b5563', '#dcdfe4') : byMode('#000000', '#ffffff'))),
  ],
  'text-halo-color': byMode('#ffffff', '#000000'),
} satisfies Record<string, ExpressionSpecification>;

/** The name of a city from the tiles, left out where its marker has the name beside it. */
function labelText(marked: number[]): ExpressionSpecification {
  return marked.length > 0 ? isOneOf(marked, '', ['get', 'name']) : ['get', 'name'];
}

/** Tells the names which cities have a marker now. */
export function setMarkedCities(map: MapboxMap, marked: number[]): void {
  if (map.getLayer(layerIds.cityLabels)) {
    map.setLayoutProperty(layerIds.cityLabels, 'text-field', labelText(marked));
  }
}

/** A marker for every city, which shows where each one is (FR-MAP-003); off by default. */
export function showCityMarkers(map: MapboxMap, visible: boolean): void {
  if (map.getLayer(layerIds.cityPoints)) {
    map.setLayoutProperty(layerIds.cityPoints, 'visibility', visible ? 'visible' : 'none');
  }
}
