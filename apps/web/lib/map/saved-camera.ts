/**
 * Where the map was while a city was selected, kept for the browser tab, so that the map comes
 * back to the same place after the city page (FR-MAP-004) instead of moving to the city again.
 */
export interface SavedCamera {
  cityId: number;
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
  padding: { top: number; bottom: number; left: number; right: number };
}

const storageKey = 'flanr:map-camera';

/** The saved camera if it belongs to the city, or null for anything else in the text. */
export function parseSavedCamera(text: string | null, cityId: number): SavedCamera | null {
  if (!text) return null;
  try {
    const camera = JSON.parse(text) as Partial<SavedCamera>;
    const numbers = [camera.zoom, camera.bearing, camera.pitch, ...(camera.center ?? [])];
    const valid =
      camera.cityId === cityId &&
      camera.center?.length === 2 &&
      numbers.every((value) => typeof value === 'number' && Number.isFinite(value)) &&
      typeof camera.padding === 'object';
    return valid ? (camera as SavedCamera) : null;
  } catch {
    return null;
  }
}

export function saveCamera(camera: SavedCamera): void {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(camera));
  } catch {
    // Storage can be full or blocked; the map then moves to the city as before.
  }
}

export function forgetCamera(): void {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    // As above.
  }
}

export function savedCamera(cityId: number): SavedCamera | null {
  try {
    return parseSavedCamera(sessionStorage.getItem(storageKey), cityId);
  } catch {
    return null;
  }
}
