import type { Map as MapboxMap } from 'mapbox-gl';
import { textColorOn, type MarkerImage } from '@/lib/map/markers';

/** Images are drawn at twice their size, so that they stay sharp when the map scales them. */
const pixelRatio = 2;

const fontFamily = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * A marker as one image: the circle with the value or the sign inside (FR-MAP-005). Drawing
 * the value into the image, and not as text above the circles, lets a larger marker cover a
 * smaller one with its value.
 */
export function drawMarker(marker: MarkerImage): ImageData {
  const { color, radius, strokeWidth } = marker;
  const size = Math.ceil((radius + strokeWidth) * 2 * pixelRatio);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser cannot draw the map markers');
  context.scale(pixelRatio, pixelRatio);

  const centre = size / pixelRatio / 2;
  const ink = marker.whiteInk ? '#ffffff' : textColorOn(color);
  const light = ink !== '#ffffff';
  context.beginPath();
  context.arc(centre, centre, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
  context.lineWidth = strokeWidth;
  // A white ring sets dark markers apart; light markers need a dark one.
  context.strokeStyle = marker.ring ?? (light ? 'rgba(17, 24, 39, 0.45)' : '#ffffff');
  context.stroke();

  context.fillStyle = ink;
  if (marker.symbol === 'house') drawHouse(context, centre, radius * 0.95, color);
  else if (marker.symbol === 'bookmark') drawBookmark(context, centre, radius * 0.5, ink);
  else if (marker.symbol === 'heart') drawHeart(context, centre, radius * 0.55, ink);
  else if (marker.value) drawValue(context, marker.value, centre, radius);

  return context.getImageData(0, 0, size, size);
}

/** The value, as large as fits the circle. */
function drawValue(
  context: CanvasRenderingContext2D,
  value: string,
  centre: number,
  radius: number,
) {
  let fontSize = Math.min(radius * 0.8, 13);
  context.font = `600 ${fontSize}px ${fontFamily}`;
  const room = radius * 1.7;
  const width = context.measureText(value).width;
  if (width > room) {
    fontSize *= room / width;
    context.font = `600 ${fontSize}px ${fontFamily}`;
  }
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  // Most fonts sit a little high on the middle baseline.
  context.fillText(value, centre, centre + fontSize * 0.06);
}

/** A house of the given width, centred: a roof over a body with a door of the marker's colour. */
function drawHouse(
  context: CanvasRenderingContext2D,
  centre: number,
  width: number,
  background: string,
) {
  const half = width / 2;
  const top = centre - half * 0.85;
  const eaves = centre - half * 0.05;
  const bottom = centre + half * 0.75;
  const wall = half * 0.7;
  context.beginPath();
  context.moveTo(centre, top);
  context.lineTo(centre + half, eaves);
  context.lineTo(centre + wall, eaves);
  context.lineTo(centre + wall, bottom);
  context.lineTo(centre - wall, bottom);
  context.lineTo(centre - wall, eaves);
  context.lineTo(centre - half, eaves);
  context.closePath();
  context.fill();
  const door = half * 0.22;
  context.fillStyle = background;
  context.fillRect(centre - door, bottom - half * 0.55, door * 2, half * 0.55);
}

/** How icons inside markers are drawn: as outlines, as the icons of the interface. */
function outline(context: CanvasRenderingContext2D, ink: string, size: number) {
  context.strokeStyle = ink;
  context.lineWidth = size * 0.3;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
}

/**
 * The outline of a bookmark of about the given half height, centred: the default icon of the
 * Planned list until lists get icons of their own.
 */
function drawBookmark(
  context: CanvasRenderingContext2D,
  centre: number,
  size: number,
  ink: string,
) {
  const half = size * 0.62;
  const top = centre - size;
  const bottom = centre + size;
  const corner = half * 0.35;
  context.beginPath();
  context.moveTo(centre - half, bottom);
  context.lineTo(centre - half, top + corner);
  context.quadraticCurveTo(centre - half, top, centre - half + corner, top);
  context.lineTo(centre + half - corner, top);
  context.quadraticCurveTo(centre + half, top, centre + half, top + corner);
  context.lineTo(centre + half, bottom);
  // The notch at the bottom.
  context.lineTo(centre, bottom - size * 0.55);
  context.closePath();
  outline(context, ink, size);
}

/** The outline of a heart of about the given half width, centred. */
function drawHeart(context: CanvasRenderingContext2D, centre: number, size: number, ink: string) {
  const top = centre - size * 0.45;
  const bottom = centre + size * 0.85;
  context.beginPath();
  context.moveTo(centre, bottom);
  context.bezierCurveTo(
    centre - size * 1.3,
    centre,
    centre - size * 0.9,
    top - size * 0.7,
    centre,
    top,
  );
  context.bezierCurveTo(
    centre + size * 0.9,
    top - size * 0.7,
    centre + size * 1.3,
    centre,
    centre,
    bottom,
  );
  context.closePath();
  outline(context, ink, size);
}

/** Adds the images that the markers need and the map does not have yet. */
export function addMarkerImages(
  map: MapboxMap,
  markers: Iterable<MarkerImage & { image: string }>,
) {
  for (const marker of markers) {
    if (map.hasImage(marker.image)) continue;
    map.addImage(marker.image, drawMarker(marker), { pixelRatio });
  }
}

/** The ID of the dot that a city's name stands beside (FR-MAP-003). */
export const cityDotImage = 'flanr-city-dot';
/** The dot of a capital of a country: the same dot with a small black dot in its middle. */
export const capitalDotImage = 'flanr-capital-dot';

/**
 * Adds the dots beside the city names: pure white with a dark ring, the same in both themes.
 * They are plain images and not signed distance fields, whose ring is drawn as a full disc under
 * the fill and showed through it while the dots faded in after a zoom.
 */
export function addCityDot(map: MapboxMap) {
  if (!map.hasImage(cityDotImage)) map.addImage(cityDotImage, drawDot(false), { pixelRatio });
  if (!map.hasImage(capitalDotImage)) map.addImage(capitalDotImage, drawDot(true), { pixelRatio });
}

function drawDot(capital: boolean): ImageData {
  const radius = 3.5;
  const ring = 1.5;
  const size = Math.ceil((radius + ring) * 2 * pixelRatio);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser cannot draw the map markers');
  context.scale(pixelRatio, pixelRatio);
  const centre = size / pixelRatio / 2;
  context.beginPath();
  context.arc(centre, centre, radius + ring / 2, 0, Math.PI * 2);
  context.fillStyle = '#ffffff';
  context.fill();
  context.lineWidth = ring;
  context.strokeStyle = '#111827';
  context.stroke();
  if (capital) {
    context.beginPath();
    context.arc(centre, centre, 1.5, 0, Math.PI * 2);
    context.fillStyle = '#111827';
    context.fill();
  }
  return context.getImageData(0, 0, size, size);
}
