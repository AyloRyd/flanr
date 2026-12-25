import {
  boundaryMinPixels,
  boundaryMinZoom,
  cityTileLayers,
  cityTileMaxZoom,
  cityTileParts,
  metresPerPixel,
  municipalityMinZoom,
  pointMinZoom,
  type SettlementType,
} from '@flanr/shared';
import type { PendingQuery, Row } from 'postgres';
import { z } from 'zod';
import type { Sql } from './db.ts';

export const tileParamsSchema = z
  .object({
    z: z.coerce.number().int().min(0).max(cityTileMaxZoom),
    x: z.coerce.number().int().min(0),
    y: z.coerce.number().int().min(0),
    /** Only this part of the tile; the whole tile without it. */
    part: z.enum(cityTileParts).optional(),
  })
  .refine(({ z, x, y }) => x < 2 ** z && y < 2 ** z, {
    message: 'x and y must be inside the zoom level',
  });

export type TileParams = z.infer<typeof tileParamsSchema>;

const tileExtent = 4096;
// Features are kept a little beyond the tile edge so that markers on the edge are not cut.
const tileBuffer = 64;

/**
 * Builds one vector tile of the city layer straight from PostGIS (FR-MAP-003), with the
 * outlines of municipalities from `municipalityMinZoom` on (FR-MAP-001), or one part of it.
 * Returns null when the tile has no features.
 */
export async function getCityTile(
  sql: Sql,
  { z, x, y, part }: TileParams,
): Promise<Uint8Array | null> {
  const tile: TileQuery = { sql, z, envelope: sql`ST_TileEnvelope(${z}, ${x}, ${y})` };
  const empty = sql`''::bytea`;
  const points = part === 'areas' ? empty : pointsLayer(tile);
  const boundaries = part === 'points' ? empty : boundariesLayer(tile);
  const municipalities =
    part === 'points' || z < municipalityMinZoom ? empty : municipalitiesLayer(tile);
  const [row] = await sql<{ tile: Uint8Array }[]>`
    SELECT ${points} || ${boundaries} || ${municipalities} AS tile
  `;
  return row && row.tile.length > 0 ? row.tile : null;
}

interface TileQuery {
  sql: Sql;
  z: number;
  /**
   * The box of the tile in Web Mercator. It stands in every condition itself and not in a common
   * table expression: PostgreSQL then sees how many rows the box holds and picks the right index.
   */
  envelope: PendingQuery<Row[]>;
}

/** The centres of the cities shown at a zoom, as an encoded layer; empty without any. */
function pointsLayer({ sql, z, envelope }: TileQuery) {
  const margin = (tileBuffer / tileExtent) * metresPerTile(z);
  return sql`coalesce((
    SELECT ST_AsMVT(points, ${cityTileLayers.points}, ${tileExtent}, 'geom', 'id')
    FROM (
      SELECT c.id, c.name_local AS name, c.name_en, c.settlement_type::text AS type, c.population,
             c.capital_status::text AS capital,
             ST_AsMVTGeom(ST_Transform(c.centre, 3857), ${envelope}, ${tileExtent}, ${tileBuffer}) AS geom
      FROM cities c
      WHERE c.in_source
        AND ${typeIn(sql, typesShownAt(pointMinZoom, z))}
        AND c.centre && ST_Transform(ST_Expand(${envelope}, ${margin}::float8), 4326)
    ) points WHERE geom IS NOT NULL), ''::bytea)`;
}

/**
 * The boundaries of the cities shown at a zoom. Earlier than its type, a boundary is sent once it
 * is larger than the smallest marker on the screen. The large ones and those of the types are
 * looked up apart: each way has an index of its own, and one condition with `OR` could use none.
 */
function boundariesLayer({ sql, z, envelope }: TileQuery) {
  const large = boundaryMinPixels * metresPerPixel(z);
  // As in the index city_tile_shapes_extent_idx (packages/db/src/schema/cities.ts).
  const extent = sql`greatest(ST_XMax(s.geom) - ST_XMin(s.geom), ST_YMax(s.geom) - ST_YMin(s.geom))`;
  const shapes = sql`
      SELECT c.id, c.settlement_type::text AS type,
             ST_AsMVTGeom(s.geom, ${envelope}, ${tileExtent}, ${tileBuffer}) AS geom
      FROM city_tile_shapes s
      JOIN cities c ON c.id = s.city_id
      WHERE c.in_source
        AND ${z} BETWEEN s.min_zoom AND s.max_zoom
        AND s.geom && ${envelope}`;
  return sql`coalesce((
    SELECT ST_AsMVT(boundaries, ${cityTileLayers.boundaries}, ${tileExtent}, 'geom', 'id')
    FROM (
      ${shapes} AND ${extent} >= ${large}
      UNION ALL
      ${shapes} AND ${extent} < ${large} AND ${typeIn(sql, typesShownAt(boundaryMinZoom, z))}
    ) boundaries WHERE geom IS NOT NULL), ''::bytea)`;
}

/** The outlines of municipalities (FR-MAP-001). */
function municipalitiesLayer({ sql, z, envelope }: TileQuery) {
  return sql`coalesce((
    SELECT ST_AsMVT(municipalities, ${cityTileLayers.municipalities}, ${tileExtent}, 'geom', 'id')
    FROM (
      SELECT m.id, ST_AsMVTGeom(s.geom, ${envelope}, ${tileExtent}, ${tileBuffer}) AS geom
      FROM municipality_tile_shapes s
      JOIN municipalities m ON m.id = s.municipality_id
      WHERE m.in_source
        AND ${z} BETWEEN s.min_zoom AND s.max_zoom
        AND s.geom && ${envelope}
    ) municipalities WHERE geom IS NOT NULL), ''::bytea)`;
}

/** The side of a tile in Web Mercator metres. */
function metresPerTile(z: number): number {
  return 512 * metresPerPixel(z);
}

/**
 * The types are passed as separate enum parameters. An array parameter would need a text-to-enum
 * cast, which PostgreSQL cannot use with the index on settlement_type.
 */
function typeIn(sql: Sql, types: SettlementType[]) {
  return types.length > 0 ? sql`c.settlement_type IN ${sql(types)}` : sql`false`;
}

function typesShownAt(minZoom: Record<SettlementType, number>, zoom: number): SettlementType[] {
  return (Object.keys(minZoom) as SettlementType[]).filter((type) => minZoom[type] <= zoom);
}
