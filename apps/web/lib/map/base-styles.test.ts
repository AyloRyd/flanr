import type { StyleSpecification } from 'mapbox-gl';
import { describe, expect, it } from 'vitest';
import {
  basemapConfig,
  imageryOption,
  withBoldCountryNames,
  withCalmerLowZoom,
  withDarkerSpace,
  withImageryLabels,
  withImageryOption,
} from './base-styles.ts';

const style = (fog: StyleSpecification['fog']): StyleSpecification => ({
  version: 8,
  sources: {},
  layers: [],
  ...(fog ? { fog } : {}),
});

describe('the space around the globe (FR-MAP-002)', () => {
  it('replaces the space colour of the globe zoom and keeps the one closer in', () => {
    const standard = style({
      'space-color': ['interpolate', ['linear'], ['zoom'], 5, 'hsl(211, 84%, 9%)', 7, 'blue'],
    });

    const space = withDarkerSpace(standard).fog?.['space-color'] as unknown[];

    expect(space[4]).not.toBe('hsl(211, 84%, 9%)');
    expect(space.slice(5)).toEqual([7, 'blue']);
  });

  it('leaves a style alone whose space colour it does not know', () => {
    const standard = style({ 'space-color': 'black' });

    expect(withDarkerSpace(standard)).toBe(standard);
    expect(withDarkerSpace(style(undefined)).fog).toBeUndefined();
  });
});

describe('roads and region boundaries at low zoom (FR-MAP-001)', () => {
  const line = (id: string, width: unknown) =>
    ({ id, type: 'line', source: 'composite', paint: { 'line-width': width } }) as never;
  const standardWith = (...layers: never[]): StyleSpecification => ({
    version: 8,
    sources: {},
    layers,
  });
  const widthOf = (style: StyleSpecification, id: string) =>
    (style.layers.find((layer) => layer.id === id) as { paint: Record<string, unknown> }).paint[
      'line-width'
    ];

  it('draws the main roads thinner where whole countries are in view and keeps them closer in', () => {
    const roads = ['interpolate', ['exponential', 1.5], ['zoom'], 3, 0.8, 12, 3.2, 18, 30];

    const width = widthOf(withCalmerLowZoom(standardWith(line('roads', roads))), 'roads');

    expect(width).toEqual([
      'interpolate',
      ['exponential', 1.5],
      ['zoom'],
      3,
      ['*', 0.4, 0.8],
      12,
      ['*', 0.7, 3.2],
      18,
      30,
    ]);
  });

  it('draws the boundaries of regions wider than the Standard style', () => {
    const style = withCalmerLowZoom(standardWith(line('admin-1-boundary', 0.3)));

    expect(widthOf(style, 'admin-1-boundary')).toEqual(
      expect.arrayContaining(['interpolate', 3, 0.5]),
    );
  });

  it('leaves roads alone whose width it does not know, and every other layer', () => {
    const style = withCalmerLowZoom(standardWith(line('roads', 2), line('water-line', 1)));

    expect(widthOf(style, 'roads')).toBe(2);
    expect(widthOf(style, 'water-line')).toBe(1);
  });
});

describe('the Standard style over satellite imagery (FR-MAP-001)', () => {
  const layer = (id: string, type: string, filter?: unknown) =>
    ({ id, type, source: 'composite', ...(filter ? { filter } : {}) }) as never;
  const standard: StyleSpecification = {
    version: 8,
    sources: {},
    layers: [
      layer('water', 'fill'),
      { id: 'bottom', type: 'slot' } as never,
      layer('2d-building', 'fill-extrusion', ['==', ['get', 'kind'], 'house']),
      layer('road-primary-polygon-fill', 'fill'),
      layer('roads-case', 'line'),
      layer('roads', 'line'),
      layer('settlement-major-label', 'symbol'),
    ],
  };
  const filterOf = (style: StyleSpecification, id: string) =>
    (style.layers.find((entry) => entry.id === id) as { filter?: unknown }).filter;
  const hidden = ['!', ['config', imageryOption]];

  it('hides the buildings and areas over the imagery, keeping their own filter', () => {
    const style = withImageryOption(standard);

    expect(filterOf(style, '2d-building')).toEqual([
      'all',
      hidden,
      ['==', ['get', 'kind'], 'house'],
    ]);
    expect(filterOf(style, 'road-primary-polygon-fill')).toEqual(hidden);
    expect(filterOf(style, 'roads-case')).toEqual(hidden);
    expect(style.schema?.[imageryOption]).toMatchObject({ default: false });
  });

  it('keeps the roads, the labels and what lies under the imagery', () => {
    const style = withImageryOption(standard);

    expect(filterOf(style, 'roads')).toBeUndefined();
    expect(filterOf(style, 'settlement-major-label')).toBeUndefined();
    expect(filterOf(style, 'water')).toBeUndefined();
  });

  it('turns the option on for the satellite style only', () => {
    const look = { light: 'night', palette: 'faded' } as const;

    expect(basemapConfig('satellite', look)[imageryOption]).toBe(true);
    expect(basemapConfig('standard', look)[imageryOption]).toBe(false);
  });
});

describe('names of countries (FR-MAP-001, FR-MAP-003)', () => {
  it('draws them in the bold weight of the font and leaves other names alone', () => {
    const symbol = (id: string) =>
      ({
        id,
        type: 'symbol',
        source: 'composite',
        layout: { 'text-font': ['DIN Pro Medium'], 'text-size': 12 },
      }) as never;
    const standard: StyleSpecification = {
      version: 8,
      sources: {},
      layers: [symbol('country-label'), symbol('state-label')],
    };

    const [country, state] = withBoldCountryNames(standard).layers as {
      layout: Record<string, unknown>;
    }[];

    expect(country?.layout['text-font']).toEqual([
      ['concat', ['config', 'font'], ' Bold'],
      'Arial Unicode MS Bold',
    ]);
    expect(country?.layout['text-size']).toBe(12);
    expect(state?.layout['text-font']).toEqual(['DIN Pro Medium']);
  });
});

describe('labels over the satellite imagery (FR-MAP-001)', () => {
  const imagery = ['config', imageryOption];
  const layer = (id: string, paint: Record<string, unknown>, text = true) =>
    ({
      id,
      type: 'symbol',
      source: 'composite',
      layout: text ? { 'text-field': ['get', 'name'] } : {},
      paint,
    }) as never;
  const paintOf = (style: StyleSpecification, id: string) =>
    (style.layers.find((each) => each.id === id) as { paint: Record<string, unknown> }).paint;

  it('makes labels white with a black halo on the imagery and keeps them elsewhere', () => {
    const style = withImageryLabels({
      version: 8,
      sources: {},
      layers: [layer('poi-label', { 'text-color': 'green', 'text-halo-color': 'white' })],
    });

    expect(paintOf(style, 'poi-label')['text-color']).toEqual([
      'case',
      imagery,
      '#ffffff',
      'green',
    ]);
    expect(paintOf(style, 'poi-label')['text-halo-color']).toEqual([
      'case',
      imagery,
      '#000000',
      'white',
    ]);
  });

  it('chooses in each output of a value by zoom, where Mapbox needs the zoom', () => {
    const byZoom = ['interpolate', ['linear'], ['zoom'], 5, 'red', 10, 'blue'];
    const style = withImageryLabels({
      version: 8,
      sources: {},
      layers: [layer('country-label', { 'text-color': byZoom })],
    });

    expect(paintOf(style, 'country-label')['text-color']).toEqual([
      'interpolate',
      ['linear'],
      ['zoom'],
      5,
      ['case', imagery, '#ffffff', 'red'],
      10,
      ['case', imagery, '#ffffff', 'blue'],
    ]);
  });

  it('leaves labels on signs and icons without text alone', () => {
    const shield = layer('road-number-shield', { 'text-color': 'black' });
    const arrow = layer('road-oneway-arrow', {}, false);
    const style = withImageryLabels({ version: 8, sources: {}, layers: [shield, arrow] });

    expect(style.layers).toEqual([shield, arrow]);
  });
});
