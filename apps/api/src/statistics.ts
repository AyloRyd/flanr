import type { CalendarVisit, StatisticsCityInfo } from '@flanr/shared';
import type { Sql } from './db.ts';

/** Everything the statistics of a user are built from (FR-STAT-001…003, FR-STAT-007). */
export interface StatisticsSources {
  visits: CalendarVisit[];
  livedCityIds: number[];
  /** The cities of the visits and of the lived-in cities. */
  cities: StatisticsCityInfo[];
  /** The day of the registration in UTC, as YYYY-MM-DD. */
  registeredOn: string;
}

export interface StatisticsStore {
  /** The visits and lived-in cities of a user with what the statistics need of their cities. */
  sources(userId: number): Promise<StatisticsSources>;
}

export function createStatisticsStore(sql: Sql): StatisticsStore {
  return {
    async sources(userId) {
      const [visits, lived, cities, [user]] = await Promise.all([
        sql<CalendarVisit[]>`
          SELECT city_id AS "cityId", date::text AS date, date_precision AS precision
          FROM visits WHERE user_id = ${userId}`,
        sql<{ cityId: number }[]>`
          SELECT city_id AS "cityId" FROM lived_cities WHERE user_id = ${userId}`,
        sql<StatisticsCityInfo[]>`
          SELECT c.id, c.name_local AS name,
            json_build_object('code', country.code, 'name', country.name_en) AS country,
            region.name_en AS region
          FROM cities c
          JOIN countries country ON country.code = c.country_code
          LEFT JOIN regions region ON region.id = c.region_1_id
          WHERE c.id IN (
            SELECT city_id FROM visits WHERE user_id = ${userId}
            UNION SELECT city_id FROM lived_cities WHERE user_id = ${userId}
          )`,
        sql<{ registeredOn: string }[]>`
          SELECT to_char(registered_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS "registeredOn"
          FROM users WHERE id = ${userId}`,
      ]);
      return {
        visits,
        livedCityIds: lived.map((row) => row.cityId),
        cities,
        registeredOn: user?.registeredOn ?? '',
      };
    },
  };
}

/** For places that never read statistics, such as writing the OpenAPI document. */
export const noStatisticsStore: StatisticsStore = {
  sources: () => {
    throw new Error('Statistics are not available here');
  },
};
