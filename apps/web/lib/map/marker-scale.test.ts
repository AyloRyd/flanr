import { describe, expect, it } from 'vitest';
import { markerScaleAt, zoomStopAt } from './marker-scale.ts';

describe('marker scale (FR-MAP-005)', () => {
  it('follows the zoom stops of the map and stays at the ends beyond them', () => {
    expect(markerScaleAt(0)).toBe(0.85);
    expect(markerScaleAt(8)).toBe(1);
    expect(markerScaleAt(11)).toBeCloseTo(1.15);
    expect(markerScaleAt(20)).toBe(1.3);
  });

  it('gives the ring around the selected city between the zoom stops too', () => {
    expect(zoomStopAt(5)).toEqual({ scale: expect.closeTo(0.925) as number, ring: 20.5 });
    expect(zoomStopAt(0).ring).toBe(19);
    expect(zoomStopAt(20).ring).toBe(27);
  });
});
