import { describe, expect, it, vi } from 'vitest';
import type { TileParams } from './city-tiles.ts';
import { cacheTiles } from './tile-cache.ts';

const tileOf = (bytes: number) => new Uint8Array(bytes);
const at = (z: number, x = 0, y = 0): TileParams => ({ z, x, y });

function setUp(options: { maxBytes?: number; maxAgeMs?: number } = {}) {
  let time = 0;
  const build = vi.fn(async ({ z }: TileParams) => (z === 0 ? null : tileOf(100)));
  const getTile = cacheTiles(build, {
    maxBytes: options.maxBytes ?? 1_000,
    maxAgeMs: options.maxAgeMs ?? 60_000,
    now: () => time,
  });
  return { build, getTile, wait: (ms: number) => (time += ms) };
}

describe('city tile cache (FR-MAP-003)', () => {
  it('builds a tile once and serves it from memory afterwards', async () => {
    const { build, getTile } = setUp();

    const first = await getTile(at(5, 16, 10));
    const second = await getTile(at(5, 16, 10));

    expect(second).toBe(first);
    expect(build).toHaveBeenCalledTimes(1);
  });

  it('keeps the parts of a tile apart', async () => {
    const { build, getTile } = setUp();

    await getTile({ ...at(5), part: 'points' });
    await getTile({ ...at(5), part: 'areas' });

    expect(build).toHaveBeenCalledTimes(2);
  });

  it('remembers empty tiles too', async () => {
    const { build, getTile } = setUp();

    await getTile(at(0));
    expect(await getTile(at(0))).toBeNull();
    expect(build).toHaveBeenCalledTimes(1);
  });

  it('builds a tile again once it is older than the maximum age', async () => {
    const { build, getTile, wait } = setUp({ maxAgeMs: 1_000 });

    await getTile(at(5));
    wait(999);
    await getTile(at(5));
    wait(1);
    await getTile(at(5));

    expect(build).toHaveBeenCalledTimes(2);
  });

  it('drops the least recently used tiles when it is full', async () => {
    const { build, getTile } = setUp({ maxBytes: 250 });

    await getTile(at(1));
    await getTile(at(2));
    await getTile(at(1));
    await getTile(at(3));
    build.mockClear();
    await getTile(at(1));
    await getTile(at(3));
    await getTile(at(2));

    expect(build.mock.calls.map(([params]) => params.z)).toEqual([2]);
  });

  it('lets requests for a tile being built wait for that build', async () => {
    const { build, getTile } = setUp();

    const [first, second] = await Promise.all([getTile(at(5)), getTile(at(5))]);

    expect(second).toBe(first);
    expect(build).toHaveBeenCalledTimes(1);
  });

  it('does not keep a failed build', async () => {
    const { build, getTile } = setUp();
    build.mockRejectedValueOnce(new Error('The database is down'));

    await expect(getTile(at(5))).rejects.toThrow('The database is down');
    expect(await getTile(at(5))).toEqual(tileOf(100));
    expect(build).toHaveBeenCalledTimes(2);
  });
});
