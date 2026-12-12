import { describe, expect, it } from 'vitest';
import {
  buildStatistics,
  statisticsQuerySchema,
  type StatisticsCityInfo,
  type StatisticsInput,
} from './statistics.ts';
import type { CalendarVisit } from './trip-calendar.ts';

const cologne: StatisticsCityInfo = {
  id: 1,
  name: 'Köln',
  country: { code: 'DE', name: 'Germany' },
  region: 'North Rhine-Westphalia',
};
const bonn: StatisticsCityInfo = { ...cologne, id: 2, name: 'Bonn' };
const munich: StatisticsCityInfo = { ...cologne, id: 3, name: 'München', region: 'Bavaria' };
const paris: StatisticsCityInfo = {
  id: 4,
  name: 'Paris',
  country: { code: 'FR', name: 'France' },
  region: 'Île-de-France',
};
const monaco: StatisticsCityInfo = {
  id: 5,
  name: 'Monaco',
  country: { code: 'MC', name: 'Monaco' },
  region: null,
};

const day = (cityId: number, date: string): CalendarVisit => ({ cityId, date, precision: 'day' });
const month = (cityId: number, date: string): CalendarVisit => ({
  cityId,
  date: `${date}-01`,
  precision: 'month',
});
const year = (cityId: number, date: string): CalendarVisit => ({
  cityId,
  date: `${date}-01-01`,
  precision: 'year',
});
const undated = (cityId: number): CalendarVisit => ({ cityId, date: null, precision: 'none' });

/** The user registered on 1 March 2026; today is 11 December 2026. */
function statistics(
  visits: CalendarVisit[],
  period: StatisticsInput['period'] = {},
  livedCityIds: number[] = [],
) {
  return buildStatistics({
    visits,
    livedCityIds,
    cities: [cologne, bonn, munich, paris, monaco],
    registeredOn: '2026-03-01',
    today: '2026-12-11',
    period,
  });
}

describe('buildStatistics: summary (FR-STAT-001)', () => {
  it('counts cities, countries and visits, undated ones included, in all time', () => {
    const result = statistics([undated(1), undated(1), undated(1), day(4, '2026-05-10')]);

    expect(result.summary).toEqual({
      cities: 2,
      countries: 2,
      visits: 4,
      travelDays: 1,
      livedInCities: 0,
    });
    expect(result.period).toEqual({ from: null, to: '2026-12-11', allTime: true });
  });

  it('counts a lived-in city as a visited city with a number of its own, without visits', () => {
    const result = statistics([day(1, '2026-05-10')], {}, [1, 3]);

    expect(result.summary).toMatchObject({ cities: 2, visits: 1, livedInCities: 2 });
    expect(result.cities.find((city) => city.id === 3)).toMatchObject({ visits: 0, livedIn: true });
  });

  it('counts travel days once however many cities a day has', () => {
    const result = statistics([day(1, '2026-05-10'), day(2, '2026-05-10'), day(1, '2026-06-01')]);

    expect(result.summary.travelDays).toBe(2);
  });

  it('lists the cities with most visits first', () => {
    const result = statistics([day(2, '2026-05-10'), day(4, '2026-05-11'), day(4, '2026-05-12')]);

    expect(result.cities.map((city) => [city.name, city.visits])).toEqual([
      ['Paris', 2],
      ['Bonn', 1],
    ]);
  });
});

describe('buildStatistics: countries and regions (FR-STAT-002)', () => {
  it('shows each country with its regions and their cities and visits', () => {
    const result = statistics([
      day(1, '2026-05-10'),
      day(2, '2026-05-11'),
      day(3, '2026-05-12'),
      day(3, '2026-05-13'),
      day(4, '2026-05-14'),
      day(5, '2026-05-15'),
    ]);

    expect(result.countries).toEqual([
      {
        code: 'DE',
        name: 'Germany',
        cities: 3,
        visits: 4,
        regions: [
          { name: 'North Rhine-Westphalia', cities: 2, visits: 2 },
          { name: 'Bavaria', cities: 1, visits: 2 },
        ],
      },
      {
        code: 'FR',
        name: 'France',
        cities: 1,
        visits: 1,
        regions: [{ name: 'Île-de-France', cities: 1, visits: 1 }],
      },
      {
        code: 'MC',
        name: 'Monaco',
        cities: 1,
        visits: 1,
        regions: [{ name: null, cities: 1, visits: 1 }],
      },
    ]);
  });
});

describe('buildStatistics: chosen period (FR-STAT-007)', () => {
  const visits2025 = [day(1, '2025-07-10'), month(2, '2025-07'), year(4, '2025')];

  it('counts every visit whose whole date lies in the period', () => {
    const result = statistics(visits2025, { from: '2025-01-01', to: '2025-12-31' });

    expect(result.summary.visits).toBe(3);
    expect(result.notCounted).toBe(0);
    expect(result.period.allTime).toBe(false);
  });

  it('leaves out a visit whose date reaches out of the period and says so', () => {
    const result = statistics(visits2025, { from: '2025-07-01', to: '2025-07-31' });

    expect(result.summary.visits).toBe(2);
    expect(result.notCounted).toBe(1);
  });

  it('counts undated visits only in a period from the beginning that reaches the registration', () => {
    const visits = [undated(1), undated(2), day(4, '2025-05-10')];

    expect(statistics(visits, { from: '2025-01-01', to: '2025-12-31' })).toMatchObject({
      summary: { visits: 1 },
      notCounted: 2,
    });
    expect(statistics(visits, { to: '2026-06-30' }).summary.visits).toBe(3);
    expect(statistics(visits, { from: '2026-03-01' })).toMatchObject({
      summary: { visits: 0 },
      notCounted: 0,
    });
  });

  it('counts lived-in cities only in all time (BR-016)', () => {
    const result = statistics([day(1, '2026-05-10')], { from: '2026-01-01' }, [3]);

    expect(result.summary).toMatchObject({ cities: 1, livedInCities: null });
    expect(result.cities.map((city) => city.id)).toEqual([1]);
  });

  it('leaves out visits outside the period altogether', () => {
    const result = statistics([day(1, '2024-05-10'), day(2, '2026-05-10')], {
      from: '2026-01-01',
      to: '2026-12-31',
    });

    expect(result.summary).toMatchObject({ cities: 1, visits: 1 });
    expect(result.notCounted).toBe(0);
  });
});

describe('buildStatistics: trip calendar within the period (FR-STAT-003, FR-STAT-007)', () => {
  it('covers all time from the earliest visit, as the trip calendar does', () => {
    const result = statistics([day(1, '2026-05-10'), day(2, '2026-05-10'), day(1, '2026-07-01')]);

    expect(result.calendar).toEqual({
      from: '2026-05-10',
      to: '2026-12-11',
      days: [
        { date: '2026-05-10', cityIds: [1, 2] },
        { date: '2026-07-01', cityIds: [1] },
      ],
      visitsBefore: 0,
    });
  });

  it('starts on the registration date with undated visits in all time', () => {
    const result = statistics([undated(1), undated(2), day(4, '2026-06-02')]);

    expect(result.calendar).toMatchObject({ from: '2026-03-01', visitsBefore: 2 });
  });

  it('starts on the first day of a period with exact dates only', () => {
    const result = statistics([day(1, '2026-05-10')], { from: '2026-01-01', to: '2026-12-31' });

    expect(result.calendar).toMatchObject({ from: '2026-01-01', to: '2026-12-31' });
  });

  it('starts after a less exact visit that lies in the period', () => {
    const result = statistics([month(1, '2025-07'), day(2, '2025-08-02'), day(2, '2025-06-02')], {
      from: '2025-01-01',
      to: '2025-12-31',
    });

    expect(result.calendar.from).toBe('2025-08-01');
    expect(result.calendar.days).toEqual([{ date: '2025-08-02', cityIds: [2] }]);
    expect(result.calendar.visitsBefore).toBe(2);
  });

  it('ignores less exact visits that lie outside the period', () => {
    const result = statistics([year(1, '2024'), undated(2), day(4, '2026-05-10')], {
      from: '2026-04-01',
    });

    expect(result.calendar.from).toBe('2026-04-01');
  });

  it('is not shown when no day of the period is certain', () => {
    const result = statistics([year(1, '2025')], { from: '2025-01-01', to: '2025-12-31' });

    expect(result.calendar).toMatchObject({ from: null, days: [], visitsBefore: 1 });
  });

  it('is not shown in all time without visits', () => {
    expect(statistics([]).calendar).toEqual({
      from: null,
      to: '2026-12-11',
      days: [],
      visitsBefore: 0,
    });
  });
});

describe('statisticsQuerySchema (FR-STAT-007)', () => {
  it('takes a period of real days', () => {
    expect(statisticsQuerySchema.safeParse({ from: '2025-01-01', to: '2025-12-31' }).success).toBe(
      true,
    );
    expect(statisticsQuerySchema.safeParse({}).success).toBe(true);
  });

  it('refuses days that do not exist and a period that ends before it starts', () => {
    expect(statisticsQuerySchema.safeParse({ from: '2025-02-30' }).success).toBe(false);
    expect(statisticsQuerySchema.safeParse({ from: '2025' }).success).toBe(false);
    expect(statisticsQuerySchema.safeParse({ from: 'yesterday' }).success).toBe(false);
    expect(statisticsQuerySchema.safeParse({ from: '2025-13-45' }).success).toBe(false);
    expect(statisticsQuerySchema.safeParse({ from: '2025-02-01', to: '2025-01-31' }).success).toBe(
      false,
    );
  });
});
