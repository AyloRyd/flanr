import {
  boundaryDetailLevels,
  boundaryMinPixels,
  boundaryMinZoom,
  metresPerPixel,
  municipalityDetailLevels,
  type SettlementType,
} from '@flanr/shared';
import type { TransactionSql } from 'postgres';

/**
 * Rebuilds the simplified boundaries used by vector tiles for one country.
 * A boundary is left out of a level where it is not shown at any of its zooms: before the zoom of
 * its type, and too small for the screen (`boundaryMinPixels`) at the level's top zoom.
 *
 * Each boundary is simplified on its own, so neighbouring boundaries may no longer meet exactly
 * at low zooms. That is not visible at the zooms where the level is used.
 */
export async function rebuildTileShapes(tx: TransactionSql, countryCode: string): Promise<void> {
  await tx`
    DELETE FROM city_tile_shapes s USING cities c
    WHERE s.city_id = c.id AND c.country_code = ${countryCode}
  `;

  for (const level of boundaryDetailLevels) {
    const types = (Object.keys(boundaryMinZoom) as SettlementType[]).filter(
      (type) => boundaryMinZoom[type] <= level.maxZoom,
    );
    await tx`
      INSERT INTO city_tile_shapes (city_id, min_zoom, max_zoom, geom)
      SELECT id, ${level.minZoom}, ${level.maxZoom}, geom
      FROM (
        SELECT c.id,
               ST_Multi(ST_CollectionExtract(ST_MakeValid(
                 ST_SimplifyPreserveTopology(ST_Transform(c.boundary, 3857), ${level.toleranceMetres})
               ), 3)) AS geom
        FROM cities c
        WHERE c.country_code = ${countryCode}
          AND c.boundary IS NOT NULL
          AND (c.settlement_type::text IN ${tx(types)}
            OR (SELECT greatest(ST_XMax(box) - ST_XMin(box), ST_YMax(box) - ST_YMin(box))
                FROM ST_Transform(ST_Envelope(c.boundary), 3857) AS box)
              >= ${boundaryMinPixels * metresPerPixel(level.maxZoom)})
      ) simplified
      WHERE NOT ST_IsEmpty(geom)
    `;
  }
  await tx`ANALYZE city_tile_shapes`;
}

/**
 * Rebuilds the simplified outlines of the municipalities of one country for vector tiles. The
 * map draws them as lines, so they are stored as lines: a polygon cut at a tile edge would get
 * an outline along the edge.
 */
export async function rebuildMunicipalityTileShapes(
  tx: TransactionSql,
  countryCode: string,
): Promise<void> {
  await tx`
    DELETE FROM municipality_tile_shapes s USING municipalities m
    WHERE s.municipality_id = m.id AND m.country_code = ${countryCode}
  `;

  for (const level of municipalityDetailLevels) {
    await tx`
      INSERT INTO municipality_tile_shapes (municipality_id, min_zoom, max_zoom, geom)
      SELECT id, ${level.minZoom}, ${level.maxZoom}, geom
      FROM (
        SELECT m.id,
               ST_Multi(ST_CollectionExtract(ST_Boundary(ST_MakeValid(
                 ST_SimplifyPreserveTopology(ST_Transform(m.boundary, 3857), ${level.toleranceMetres})
               )), 2)) AS geom
        FROM municipalities m
        WHERE m.country_code = ${countryCode} AND m.in_source
      ) simplified
      WHERE NOT ST_IsEmpty(geom)
    `;
  }
  await tx`ANALYZE municipality_tile_shapes`;
}
