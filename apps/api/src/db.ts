import postgres from 'postgres';

export type Sql = postgres.Sql;

export function createSql(databaseUrl: string): Sql {
  return postgres(databaseUrl, { max: 10 });
}

/**
 * Connections of their own for the map tiles, so that the many tiles of a moving map do not hold
 * up the requests of the page. Without prepared statements: after five runs PostgreSQL plans
 * those once for all tiles, and a plan that suits a street needs seconds for a continent.
 */
export function createTileSql(databaseUrl: string): Sql {
  return postgres(databaseUrl, { max: 8, prepare: false });
}

export async function isDatabaseReachable(sql: Sql): Promise<boolean> {
  try {
    await sql`select 1`;
    return true;
  } catch {
    return false;
  }
}
