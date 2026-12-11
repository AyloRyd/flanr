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
 * The Standard style with its names of countries in the bold weight of its font instead of the
 * medium one, so that they stand above Flanr's names of cities, which go up to medium where
 * whole countries are in view (FR-MAP-001, FR-MAP-003).
 */
export function withBoldCountryNames(standard: StyleSpecification): StyleSpecification {
  return {
    ...standard,
    layers: standard.layers.map((layer) =>
      layer.id === 'country-label'
        ? ({
            ...layer,
            layout: {
              ...layer.layout,
              'text-font': [['concat', ['config', 'font'], ' Bold'], 'Arial Unicode MS Bold'],
            },
          } as LayerSpecification)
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

/** The option of Flanr's Standard style that hides what covers the satellite imagery. */
export const imageryOption = 'flanrImagery';

/** Kinds of layer that are drawn as areas or detail, which would cover the imagery. */
const areaTypes = new Set(['fill', 'fill-extrusion']);

/** Lines and signs of the street detail that Mapbox's Standard Satellite style leaves out. */
const streetDetail =
  /building|indoor|hd-|case|shadow|oneway|crosswalk|turning|gate-fence|construction/;

/**
 * The Standard style with an option that hides, over the satellite imagery, the buildings, the
 * areas of roads and the street detail above the imagery, as Mapbox's Standard Satellite style
 * does; roads, boundaries and labels stay (FR-MAP-001). The option, unlike another style, lets
 * the map switch in place.
 */
export function withImageryOption(standard: StyleSpecification): StyleSpecification {
  const bottom = standard.layers.findIndex(
    (layer) => layer.type === 'slot' && layer.id === 'bottom',
  );
  if (bottom < 0) return standard;
  const imagery: unknown = ['config', imageryOption];
  return {
    ...standard,
    schema: { ...standard.schema, [imageryOption]: { default: false, type: 'boolean' } },
    layers: standard.layers.map((layer, index) => {
      const covers = index > bottom && (areaTypes.has(layer.type) || streetDetail.test(layer.id));
      if (!covers || !('filter' in layer || canFilter(layer))) return layer;
      const filter =
        'filter' in layer && layer.filter ? ['all', ['!', imagery], layer.filter] : ['!', imagery];
      return { ...layer, filter } as LayerSpecification;
    }),
  } as StyleSpecification;
}

/** Labels drawn on a sign of their own, such as road numbers, which keep their colours. */
const signLabels = /shield/;

/**
 * The Standard style with every label white with a black halo over the satellite imagery, as
 * Flanr's names of cities are: the light halos of the Standard style stand out on a photo as
 * pale smudges (FR-MAP-001). Labels on a sign of their own keep their colours.
 */
export function withImageryLabels(standard: StyleSpecification): StyleSpecification {
  return {
    ...standard,
    layers: standard.layers.map((layer) => {
      if (layer.type !== 'symbol' || !layer.layout?.['text-field'] || signLabels.test(layer.id)) {
        return layer;
      }
      const paint: Record<string, unknown> = layer.paint ?? {};
      return {
        ...layer,
        paint: {
          ...paint,
          'text-color': onImagery(paint['text-color'] ?? '#000000', '#ffffff'),
          'text-halo-color': onImagery(paint['text-halo-color'] ?? 'rgba(0, 0, 0, 0)', '#000000'),
          'text-halo-width': onImagery(paint['text-halo-width'] ?? 0, 1.2),
        },
      } as LayerSpecification;
    }),
  };
}

/**
 * A paint value that is `imagery` over the satellite imagery and `value` elsewhere. Mapbox takes
 * the zoom only at the top of an expression, so a value by zoom gets the choice in each output.
 */
export function onImagery(value: unknown, imagery: unknown): unknown {
  if (isByZoom(value)) {
    const [operator, ...rest] = value;
    const head = operator === 'step' ? 2 : 3;
    const args = rest.slice(head - 1);
    return [
      operator,
      ...rest.slice(0, head - 1),
      ...args.map((arg, index) =>
        // In a step the outputs are at even places, in an interpolation at odd ones.
        (operator === 'step' ? index % 2 === 0 : index % 2 === 1) ? onImagery(arg, imagery) : arg,
      ),
    ];
  }
  return ['case', ['config', imageryOption], imagery, value];
}

/** Whether a value is a step or interpolation by zoom. */
function isByZoom(value: unknown): value is unknown[] {
  if (!Array.isArray(value)) return false;
  const input: unknown = value[0] === 'step' ? value[1] : value[2];
  const operator: unknown = value[0];
  return (
    (operator === 'step' || String(operator).startsWith('interpolate')) &&
    Array.isArray(input) &&
    input[0] === 'zoom'
  );
}

/** Layers that take a filter: those drawn from a source, apart from models and clips. */
function canFilter(layer: LayerSpecification): boolean {
  return ['fill', 'fill-extrusion', 'line', 'symbol', 'circle'].includes(layer.type);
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

export function basemapConfig(name: BaseStyleName, look: MapLook) {
  const imagery = name === 'satellite';
  return {
    // The imagery is a photo taken by day, in its own colours; the settings show both inactive.
    lightPreset: imagery ? 'day' : look.light,
    theme: imagery ? 'default' : look.palette,
    // Buildings in 3D would hide the imagery, and so would the areas drawn over it.
    show3dObjects: !imagery,
    [imageryOption]: imagery,
  };
}

/** Mapbox's satellite imagery (FR-MAP-001), under the roads and labels of the Standard style. */
export const satelliteSourceId = 'flanr-satellite';

/**
 * Mapbox Satellite as a raster tileset: sharp down to single streets, and credited by Mapbox's
 * own attribution, which the tileset carries.
 */
export const satelliteSource: SourceSpecification = {
  type: 'raster',
  url: 'mapbox://mapbox.satellite',
  tileSize: 256,
};

export const satelliteLayer: LayerSpecification = {
  id: satelliteSourceId,
  type: 'raster',
  source: satelliteSourceId,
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
