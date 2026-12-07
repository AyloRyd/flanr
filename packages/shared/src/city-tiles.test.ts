import { describe, expect, it } from 'vitest';
import { boundaryMinZoom, boundaryZoomFor, metresPerPixel } from './city-tiles.ts';

describe('the zoom from which a boundary is in the tiles (FR-MAP-003)', () => {
  it('is earlier than its type for a boundary larger than a marker on the screen', () => {
    // 20 km across is 24 pixels or more from zoom 7 on.
    expect(boundaryZoomFor('village', 20_000)).toBe(7);
    expect(20_000 / metresPerPixel(7)).toBeGreaterThanOrEqual(24);
    expect(20_000 / metresPerPixel(6)).toBeLessThan(24);
  });

  it('stays at the zoom of its type for a small boundary', () => {
    expect(boundaryZoomFor('hamlet', 200)).toBe(boundaryMinZoom.hamlet);
    expect(boundaryZoomFor('city', 1_000)).toBe(boundaryMinZoom.city);
  });

  it('is never below zero', () => {
    expect(boundaryZoomFor('town', 10_000_000)).toBe(0);
  });
});
