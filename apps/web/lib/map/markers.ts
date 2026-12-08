import { ratingColor, ratingScaleColors, type MapCity, type VisitedMapCity } from '@flanr/shared';

/** The three modes of a user's map (FR-MAP-005). */
export const mapModes = ['visits', 'rating', 'population'] as const;
export type MapMode = (typeof mapModes)[number];

/**
 * How a marker looks. The radius is in pixels at a middle zoom; the map scales it with zoom. It
 * is the same with and without the value inside, which it is large enough to hold.
 */
export interface MarkerStyle {
  color: string;
  radius: number;
  strokeWidth: number;
  /**
   * A sign inside the marker in place of the value: a house for a lived-in city (BR-016), a bookmark
   * for a planned one and a heart for one of the Wishlist (FR-MAP-006).
   */
  symbol?: 'house' | 'bookmark' | 'heart';
  /** The colour of the ring, where it is not the one that suits the fill. */
  ring?: string;
  /** White ring and value whatever the colour, as the rating markers have them. */
  whiteInk?: boolean;
}

/**
 * A group of cities that look the same on the map, as the legend lists it. `rank` orders the
 * groups: a higher rank is drawn above a lower one and listed first.
 */
export interface MarkerClass {
  key: string;
  rank: number;
  style: MarkerStyle;
}

/** For cities without a rating or a known population; explained in the legend. */
export const neutralColor = '#9ca3af';

const stroke = 1.5;

/**
 * Visits mode: size and colour grow with the number of visits, in one hue from light to dark.
 * A lived-in city has a marker of its own above any number of visits, with a house (BR-016).
 */
const visitClasses = [
  { key: 'visits1', min: 1, style: { color: '#60a5fa', radius: 10, strokeWidth: stroke } },
  { key: 'visits2', min: 2, style: { color: '#2563eb', radius: 12.5, strokeWidth: stroke } },
  { key: 'visits5', min: 5, style: { color: '#1e40af', radius: 15, strokeWidth: stroke } },
  { key: 'visits10', min: 10, style: { color: '#172554', radius: 17.5, strokeWidth: stroke } },
].map((entry, index) => ({ ...entry, rank: index + 1 }));

const livedClass: MarkerClass = {
  key: 'lived',
  rank: visitClasses.length + 1,
  style: { color: '#e11d48', radius: 18, strokeWidth: stroke, symbol: 'house' },
};

/**
 * Population mode: size grows with the population, and the colour goes from near white for the
 * smallest places through yellow, orange and red to near black for the largest.
 */
const populationClasses = [
  { key: 'population0', min: 0, color: '#f7f3ea', radius: 8 },
  { key: 'population5k', min: 5_000, color: '#f5df6b', radius: 9.5 },
  { key: 'population10k', min: 10_000, color: '#f7bb2e', radius: 11 },
  { key: 'population50k', min: 50_000, color: '#f8901f', radius: 13 },
  { key: 'population100k', min: 100_000, color: '#ef6a2c', radius: 15 },
  { key: 'population500k', min: 500_000, color: '#e0393a', radius: 17.5 },
  { key: 'population1m', min: 1_000_000, color: '#b42a45', radius: 20 },
  { key: 'population3m', min: 3_000_000, color: '#6e1a3c', radius: 23 },
  { key: 'population10m', min: 10_000_000, color: '#24101a', radius: 27 },
].map(({ key, min, color, radius }, index) => ({
  key,
  min,
  rank: index + 1,
  style: { color, radius, strokeWidth: stroke },
}));

const unknownPopulationClass: MarkerClass = {
  key: 'populationUnknown',
  rank: 0,
  style: { color: neutralColor, radius: 8, strokeWidth: stroke },
};

/** Rating mode: one size, the colour of the rating scale (SRS appendix C). */
const ratedRadius = 13;
const unratedClass: MarkerClass = {
  key: 'unrated',
  rank: 0,
  style: { color: neutralColor, radius: 10, strokeWidth: stroke },
};

/** The group of the highest class whose lower bound the value reaches. */
function classFor<C extends { min: number }>(classes: C[], value: number): C | undefined {
  return classes.findLast((entry) => value >= entry.min);
}

export function visitsClass(city: VisitedMapCity): MarkerClass {
  if (city.livedIn) return livedClass;
  return classFor(visitClasses, city.visitCount) ?? (visitClasses[0] as MarkerClass);
}

export function populationClass(city: MapCity): MarkerClass {
  if (city.population === null) return unknownPopulationClass;
  return classFor(populationClasses, city.population) ?? unknownPopulationClass;
}

/**
 * Ratings form one class per value on the scale, so that the legend can count them, and a
 * better rating is drawn above a worse one.
 */
export function ratingClass(city: VisitedMapCity): MarkerClass {
  if (city.rating === null) return unratedClass;
  return {
    key: `rating${city.rating}`,
    rank: city.rating * 2,
    style: {
      color: ratingColor(city.rating),
      radius: ratedRadius,
      strokeWidth: stroke,
      whiteInk: true,
    },
  };
}

export function markerClass(mode: MapMode, city: VisitedMapCity): MarkerClass {
  if (mode === 'visits') return visitsClass(city);
  if (mode === 'rating') return ratingClass(city);
  return populationClass(city);
}

/** One line of a legend, with the number of the user's cities it stands for. */
export interface LegendEntry {
  key: string;
  style: MarkerStyle;
  count: number;
  /** Instead of one marker: the colours of the whole ratings 1 to 10 (SRS appendix C). */
  scale?: readonly string[];
}

/**
 * The legend of a mode (FR-MAP-005). It lists every class of the mode, also those that no city
 * of the user is in, so that the legend explains the scale and not only the data.
 */
export function legendFor(mode: MapMode, cities: VisitedMapCity[]): LegendEntry[] {
  const counts = new Map<string, number>();
  for (const city of cities) {
    const key = markerClass(mode, city).key;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const entry = (item: MarkerClass): LegendEntry => ({
    key: item.key,
    style: item.style,
    count: counts.get(item.key) ?? 0,
  });

  if (mode === 'rating') {
    const rated = cities.filter((city) => city.rating !== null).length;
    const ratedStyle = { color: ratingColor(10), radius: ratedRadius, strokeWidth: stroke };
    // Unrated cities keep their neutral colour without a line of their own.
    return [{ key: 'rated', style: ratedStyle, count: rated, scale: ratingScaleColors }];
  }
  const classes =
    mode === 'visits'
      ? [livedClass, ...visitClasses.toReversed()]
      : [...populationClasses.toReversed(), unknownPopulationClass];
  return classes.map(entry);
}

/**
 * Planned cities have a white marker with a black ring and a bookmark, unlike any visited one
 * (FR-MAP-006).
 */
export const plannedStyle: MarkerStyle = {
  color: '#ffffff',
  // As large as the marker of a city of 50,000 people in population mode.
  radius: 13,
  strokeWidth: 2,
  symbol: 'bookmark',
  ring: '#111827',
};

/** Cities of the Wishlist look like planned ones with a heart in place of the bookmark (FR-MAP-006). */
export const wishlistStyle: MarkerStyle = { ...plannedStyle, symbol: 'heart' };

/**
 * With small markers every marker is one small dot of its colour, so that cities stay apart
 * when the whole country is in view (FR-MAP-005). A dot has no room for a value or a sign.
 */
export function smallMarker({ color, whiteInk, ring }: MarkerStyle): MarkerStyle {
  return {
    color,
    radius: 7,
    strokeWidth: 1.9,
    ...(whiteInk ? { whiteInk } : {}),
    ...(ring ? { ring } : {}),
  };
}

const compactNumber = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 2,
});

/**
 * The value of the mode for the inside of a city's marker (FR-MAP-005): the number of visits,
 * the rating or the population. Empty when the city has none.
 */
export function markerValue(mode: MapMode, city: VisitedMapCity): string {
  if (mode === 'visits') return city.visitCount > 0 ? String(city.visitCount) : '';
  if (mode === 'rating') return city.rating === null ? '' : String(city.rating);
  return city.population === null ? '' : compactNumber.format(city.population);
}

/** Dark text on light markers, white on dark ones, by the colour's relative luminance. */
export function textColorOn(color: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111827' : '#ffffff';
}

/**
 * What a marker shows inside: the value of the mode, a sign or nothing. Markers that look the
 * same share one image on the map.
 */
export interface MarkerImage extends MarkerStyle {
  value: string;
}

/** The name of a marker's image on the map, which tells every image apart. */
export function markerImageId(marker: MarkerImage): string {
  const { color, radius, strokeWidth, symbol, ring, whiteInk, value } = marker;
  return [
    'flanr-marker',
    color,
    radius,
    strokeWidth,
    symbol ?? '',
    ring ?? '',
    whiteInk ? 'white' : '',
    value,
  ].join('|');
}
