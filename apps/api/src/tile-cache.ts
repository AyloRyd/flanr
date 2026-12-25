import type { TileParams } from './city-tiles.ts';

type GetTile = (params: TileParams) => Promise<Uint8Array | null>;

export interface TileCacheOptions {
  /** How many bytes of tiles to keep; the least recently used tiles go first. */
  maxBytes: number;
  /** How long a tile is served from memory before it is built again. */
  maxAgeMs: number;
  now?: () => number;
}

interface Entry {
  tile: Uint8Array | null;
  storedAt: number;
}

/** An empty tile takes no room, but still counts, so the cache cannot fill up with them. */
const emptyTileBytes = 64;

/**
 * Keeps built city tiles in memory (FR-MAP-003). Building a low-zoom tile from PostGIS takes up
 * to a few seconds, and zooming out quickly asks for many of them at once. Cities change only
 * when they are imported, so a tile is kept for as long as browsers may cache it.
 * Requests for a tile that is being built wait for that build instead of starting another one.
 */
export function cacheTiles(getTile: GetTile, options: TileCacheOptions): GetTile {
  const { maxBytes, maxAgeMs, now = Date.now } = options;
  // A Map keeps insertion order: the first key is the least recently used tile.
  const entries = new Map<string, Entry>();
  const building = new Map<string, Promise<Uint8Array | null>>();
  let usedBytes = 0;

  const remove = (key: string) => {
    const entry = entries.get(key);
    if (!entry) return;
    usedBytes -= sizeOf(entry.tile);
    entries.delete(key);
  };

  const store = (key: string, tile: Uint8Array | null) => {
    remove(key);
    if (sizeOf(tile) > maxBytes) return;
    entries.set(key, { tile, storedAt: now() });
    usedBytes += sizeOf(tile);
    for (const oldest of entries.keys()) {
      if (usedBytes <= maxBytes) break;
      remove(oldest);
    }
  };

  return async (params) => {
    const key = `${params.z}/${params.x}/${params.y}/${params.part ?? ''}`;
    const entry = entries.get(key);
    if (entry && now() - entry.storedAt < maxAgeMs) {
      // Moves the tile to the end, as the most recently used.
      entries.delete(key);
      entries.set(key, entry);
      return entry.tile;
    }

    const pending = building.get(key);
    if (pending) return pending;

    const build = getTile(params)
      .then((tile) => {
        store(key, tile);
        return tile;
      })
      .finally(() => building.delete(key));
    building.set(key, build);
    return build;
  };
}

function sizeOf(tile: Uint8Array | null): number {
  return tile ? tile.byteLength : emptyTileBytes;
}
