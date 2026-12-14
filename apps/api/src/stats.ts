import {
  buildUserStats,
  type CalendarVisit,
  type StatsCityInfo,
  type StatsPeriod,
  type UserStats,
} from '@flanr/shared';
import type { Sql } from './db.ts';

/** A user's statistics (FR-STAT-001…004, FR-STAT-007). */
export interface StatsStore {
  /**
   * The statistics of the user for a period, or for all time when it is null. `today` is the
   * last day the trip calendar may start on.
   */
  stats(userId: number, period: StatsPeriod | null, today: string): Promise<UserStats>;
}

export function createStatsStore(sql: Sql): StatsStore {
  return {
    async stats(userId, period, today) {
      const [visits, lived, cities, [user]] = await Promise.all([
        sql<CalendarVisit[]>`
          SELECT city_id AS "cityId", date::text AS date, date_precision AS precision
          FROM visits WHERE user_id = ${userId}`,
        sql<{ cityId: number }[]>`
          SELECT city_id AS "cityId" FROM lived_cities WHERE user_id = ${userId}`,
        // Coordinates are rounded to about a metre, as on the map.
        sql<StatsCityInfo[]>`
          SELECT c.id AS "cityId", c.name_local AS name, c.name_en AS "nameEn",
            c.country_code AS "countryCode",
            country.name_en AS "countryName", c.region_1_id AS "regionId",
            region.name_en AS "regionName",
            round(ST_Y(c.centre)::numeric, 5)::float8 AS latitude,
            round(ST_X(c.centre)::numeric, 5)::float8 AS longitude,
            c.settlement_type AS "settlementType", c.population,
            rating.subjective::float8 AS rating
          FROM cities c
          JOIN countries country ON country.code = c.country_code
          LEFT JOIN regions region ON region.id = c.region_1_id
          LEFT JOIN city_ratings rating ON rating.user_id = ${userId} AND rating.city_id = c.id
          WHERE c.id IN (
            SELECT city_id FROM visits WHERE user_id = ${userId}
            UNION SELECT city_id FROM lived_cities WHERE user_id = ${userId}
          )`,
        sql<{ registeredOn: string }[]>`
          SELECT to_char(registered_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS "registeredOn"
          FROM users WHERE id = ${userId}`,
      ]);
      const input = {
        visits,
        livedCityIds: lived.map((row) => row.cityId),
        cities,
        registeredOn: user?.registeredOn ?? today,
        today,
      };
      return buildUserStats(input, period);
    },
  };
}

/** For places that never reach the statistics, such as writing the OpenAPI document. */
export const noStatsStore = new Proxy({} as StatsStore, {
  get: () => () => {
    throw new Error('Statistics are not available here');
  },
});
