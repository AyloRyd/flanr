import postgres from 'postgres';
import { rebuildMunicipalityTileShapes, rebuildTileShapes } from '../pipeline/tile-shapes.ts';

/**
 * Rebuilds the simplified boundaries of the vector tiles for every country, after a change to
 * the rules of which boundary goes into which zoom, without importing the cities again.
 */
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is not set');

const sql = postgres(databaseUrl, { max: 1, onnotice: () => {} });
try {
  const countries = await sql<{ code: string }[]>`SELECT code FROM countries ORDER BY code`;
  for (const { code } of countries) {
    const started = Date.now();
    await sql.begin(async (tx) => {
      await rebuildTileShapes(tx, code);
      await rebuildMunicipalityTileShapes(tx, code);
    });
    console.log(`${code}: ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
} finally {
  await sql.end();
}
