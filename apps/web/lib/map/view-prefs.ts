import {
  baseStyleNames,
  mapLights,
  mapPalettes,
  projectionNames,
  type BaseStyleName,
  type MapLight,
  type MapPalette,
  type ProjectionName,
} from './base-styles';
import { mapModes, type MapMode } from './markers';

/** How the user set up the map workspace; remembered in the browser (FR-MAP-008). */
export interface MapPrefs {
  mode: MapMode;
  /** The user's visited cities on the map; without them the options for them do nothing. */
  visited: boolean;
  /** The user's planned cities on the map, as hollow markers (FR-MAP-006). */
  planned: boolean;
  /** The user's Wishlist on the map, as markers with a heart (FR-MAP-006, FR-LIST-011). */
  wishlist: boolean;
  /** The value of the mode inside the markers (FR-MAP-005). */
  values: boolean;
  /** Every marker as one small dot, without values (FR-MAP-005). */
  smallMarkers: boolean;
  /** A marker for every city of Flanr (FR-MAP-003). */
  cityMarkers: boolean;
  /** The boundaries of all visited cities, shown as the selected one's (FR-MAP-004). */
  boundaries: boolean;
  /** The legend unfolded in the map settings (FR-MAP-005). */
  legend: boolean;
  baseStyle: BaseStyleName;
  /** The globe or the flat map (FR-MAP-002). */
  projection: ProjectionName;
  /** Light or dark map, or as the system is; the interface has its own theme (§6.1). */
  /** The map's own light and colours, apart from the interface's theme (§6.1). */
  mapLight: MapLight;
  mapPalette: MapPalette;
}

export const defaultMapPrefs: MapPrefs = {
  mode: 'visits',
  visited: true,
  planned: false,
  wishlist: false,
  values: false,
  smallMarkers: false,
  cityMarkers: false,
  boundaries: false,
  legend: true,
  baseStyle: 'standard',
  projection: 'globe',
  mapLight: 'day',
  mapPalette: 'default',
};

/** Reads stored preferences; anything missing or not understood keeps its default. */
export function readMapPrefs(stored: string | null): MapPrefs {
  let raw: Record<string, unknown> = {};
  try {
    const parsed: unknown = stored ? JSON.parse(stored) : {};
    if (parsed && typeof parsed === 'object') raw = parsed as Record<string, unknown>;
  } catch {
    // A broken value is as good as none.
  }
  const flag = (key: keyof MapPrefs) =>
    typeof raw[key] === 'boolean' ? raw[key] : (defaultMapPrefs[key] as boolean);
  return {
    mode: mapModes.find((mode) => mode === raw.mode) ?? defaultMapPrefs.mode,
    visited: flag('visited'),
    planned: flag('planned'),
    wishlist: flag('wishlist'),
    values: flag('values'),
    smallMarkers: flag('smallMarkers'),
    cityMarkers: flag('cityMarkers'),
    boundaries: flag('boundaries'),
    legend: flag('legend'),
    baseStyle: baseStyleNames.find((style) => style === raw.baseStyle) ?? defaultMapPrefs.baseStyle,
    projection:
      projectionNames.find((name) => name === raw.projection) ?? defaultMapPrefs.projection,
    mapLight: mapLights.find((light) => light === raw.mapLight) ?? defaultMapPrefs.mapLight,
    mapPalette:
      mapPalettes.find((palette) => palette === raw.mapPalette) ?? defaultMapPrefs.mapPalette,
  };
}
