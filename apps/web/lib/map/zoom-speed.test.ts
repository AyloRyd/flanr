import { describe, expect, it } from 'vitest';
import { recentSamples, zoomSpeed } from './zoom-speed.ts';

describe('wheel zoom speed (FR-MAP-003)', () => {
  it('is the change of zoom over the time of the samples, in levels a second', () => {
    expect(
      zoomSpeed([
        { time: 1000, zoom: 9 },
        { time: 1050, zoom: 8.8 },
        { time: 1100, zoom: 8.5 },
      ]),
    ).toBeCloseTo(5);
  });

  it('counts zooming in as fast as zooming out', () => {
    expect(
      zoomSpeed([
        { time: 0, zoom: 4 },
        { time: 100, zoom: 4.3 },
      ]),
    ).toBeCloseTo(3);
  });

  it('is zero without samples or over too short a time to tell', () => {
    expect(zoomSpeed([])).toBe(0);
    expect(zoomSpeed([{ time: 0, zoom: 4 }])).toBe(0);
    expect(
      zoomSpeed([
        { time: 0, zoom: 4 },
        { time: 10, zoom: 3 },
      ]),
    ).toBe(0);
  });

  it('measures over the last 150 ms only', () => {
    const samples = [0, 100, 200, 300].map((time) => ({ time, zoom: 5 }));

    expect(recentSamples(samples, 300).map(({ time }) => time)).toEqual([200, 300]);
  });
});
