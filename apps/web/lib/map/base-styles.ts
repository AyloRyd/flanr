import type { LayerSpecification, SourceSpecification, StyleSpecification } from 'mapbox-gl';

/** The two base map styles (FR-MAP-001). */
export const baseStyleNames = ['standard', 'satellite'] as const;
export type BaseStyleName = (typeof baseStyleNames)[number];

/** The globe, or the flat map in Web Mercator (FR-MAP-002). */
export const projectionNames = ['globe', 'mercator'] as const;
export type ProjectionName = (typeof projectionNames)[number];

export const standardStyleUrl = 'mapbox://styles/mapbox/standard';

/** The ID of Mapbox's Standard style inside Flanr's style, for its configuration. */
export const basemapId = 'basemap';

/** The settlement labels of the Standard style; those of countries and regions stay. */
const settlementLabels = new Set([
  'settlement-major-label',
  'settlement-minor-label',
  'settlement-subdivision-label',
]);

/**
 * The Standard style without its names of settlements, so that Flanr's names are the only ones
 * (FR-MAP-003). Its configuration can hide place labels only all together, countries included,
 * so the layers are hidden in the style itself.
 */
export function withoutSettlementLabels(standard: StyleSpecification): StyleSpecification {
  return {
    ...standard,
    layers: standard.layers.map((layer) =>
      settlementLabels.has(layer.id)
        ? ({ ...layer, layout: { ...layer.layout, visibility: 'none' } } as LayerSpecification)
        : layer,
    ),
  };
}

/**
 * How much thinner the main roads of the Standard style are drawn, by the zoom of the stops of
 * their width. Zoomed out to countries the roads are many and would cover the map.
 */
const roadWidthScale: Record<number, number> = { 3: 0.4, 12: 0.7 };

/**
 * Wider boundaries of first-level regions, such as the German states: the Standard style draws
 * them about 0.4 px wide where whole countries are in view, too faint to see.
 */
const regionBoundaryWidth = ['interpolate', ['linear'], ['zoom'], 3, 0.5, 5, 0.8, 8, 1.3, 12, 2];

/**
 * The Standard style with thinner roads at low zoom and visible boundaries of regions
 * (FR-MAP-001). A road layer whose width it does not know is left as it is.
 */
export function withCalmerLowZoom(standard: StyleSpecification): StyleSpecification {
  return {
    ...standard,
    layers: standard.layers.map((layer) => {
      if (layer.id === 'roads') {
        const width = scaledStops(layer.paint?.['line-width' as never], roadWidthScale);
        return width ? withPaint(layer, { 'line-width': width }) : layer;
      }
      if (layer.id === 'admin-1-boundary') {
        return withPaint(layer, { 'line-width': regionBoundaryWidth });
      }
      return layer;
    }),
  };
}

function withPaint(layer: LayerSpecification, paint: Record<string, unknown>): LayerSpecification {
  return { ...layer, paint: { ...layer.paint, ...paint } } as LayerSpecification;
}

/**
 * Multiplies the outputs of an ["interpolate", easing, ["zoom"], zoom, output, ...] expression by
 * the scale of their zoom. Returns null for any other value.
 */
export function scaledStops(value: unknown, scale: Record<number, number>): unknown[] | null {
  if (!Array.isArray(value) || value[0] !== 'interpolate' || value.length < 5) return null;
  const scaled: unknown[] = [...value];
  for (let i = 3; i + 1 < scaled.length; i += 2) {
    const factor = scale[scaled[i] as number];
    if (factor !== undefined) scaled[i + 1] = ['*', factor, scaled[i + 1]];
  }
  return scaled;
}

/** The space around the globe, darker than Mapbox's blue so that the stars stand out. */
const spaceColor = 'hsl(222, 45%, 3%)';

/**
 * The Standard style with a darker space around the globe. Its space colour changes with the
 * zoom; only the colour of the globe's zoom range is replaced, closer in the sky stays as it is.
 */
export function withDarkerSpace(standard: StyleSpecification): StyleSpecification {
  const space: unknown = standard.fog?.['space-color'];
  // ["interpolate", easing, ["zoom"], zoom, colour, ...]: the colour of the first stop.
  if (!Array.isArray(space) || space[0] !== 'interpolate' || space.length < 5) return standard;
  const darker = [...space];
  darker[4] = spaceColor;
  return {
    ...standard,
    fog: { ...standard.fog, 'space-color': darker as typeof space },
  } as StyleSpecification;
}

/**
 * Free satellite imagery until the Mapbox account has its own (FR-MAP-001): Sentinel-2
 * cloudless 2016 by EOX, under CC BY 4.0. The later years are licensed for non-commercial use
 * only. The imagery has a resolution of 10 m, so it gets blurry from about zoom 14 on.
 */
const satellite = {
  sourceId: 'flanr-satellite',
  tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
  maxzoom: 14,
  attribution:
    '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016)',
};

/** The configuration of the Standard style for a base style and theme. */
/** The lights of Mapbox's Standard style, from the morning to the night. */
export const mapLights = ['dawn', 'day', 'dusk', 'night'] as const;
export type MapLight = (typeof mapLights)[number];

/** The colour themes of Mapbox's Standard style. */
export const mapPalettes = ['default', 'faded', 'monochrome'] as const;
export type MapPalette = (typeof mapPalettes)[number];

/** How the base map looks, apart from the interface's theme (§6.1). */
export interface MapLook {
  light: MapLight;
  palette: MapPalette;
}

/** Whether Flanr's own layers need their look for a dark map. */
export function isDarkLight(light: MapLight): boolean {
  return light === 'dusk' || light === 'night';
}

export function basemapConfig(name: BaseStyleName, look: MapLook) {
  const imagery = name === 'satellite';
  return {
    // The imagery is a photo taken by day.
    lightPreset: imagery ? 'day' : look.light,
    theme: look.palette,
    // Buildings in 3D would hide the imagery.
    show3dObjects: !imagery,
  };
}

export const satelliteSourceId = satellite.sourceId;

export const satelliteSource: SourceSpecification = {
  type: 'raster',
  tiles: satellite.tiles,
  tileSize: 256,
  maxzoom: satellite.maxzoom,
  attribution: satellite.attribution,
};

export const satelliteLayer: LayerSpecification = {
  id: satellite.sourceId,
  type: 'raster',
  source: satellite.sourceId,
  // Above the land and water of the Standard style, below its roads and labels.
  slot: 'bottom',
  paint: { 'raster-emissive-strength': 1 },
};

/**
 * Flanr's base map (FR-MAP-001): Mapbox's Standard style at day or night by the site's theme,
 * and for satellite the imagery under its roads and labels. `standard` is the Standard style as
 * Flanr shows it; without it, the map loads the style as Mapbox has it.
 */
export function mapStyle(
  name: BaseStyleName,
  look: MapLook,
  standard: StyleSpecification | null,
): StyleSpecification {
  const imagery = name === 'satellite';
  return {
    version: 8,
    // Flanr's own labels need the fonts too.
    glyphs: 'mapbox://fonts/mapbox/{fontstack}/{range}.pbf',
    imports: [
      {
        id: basemapId,
        url: standardStyleUrl,
        ...(standard ? { data: standard } : {}),
        config: basemapConfig(name, look),
      },
    ],
    sources: imagery ? { [satelliteSourceId]: satelliteSource } : {},
    layers: imagery ? [satelliteLayer] : [],
  };
}
