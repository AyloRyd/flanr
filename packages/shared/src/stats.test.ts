import { describe, expect, it } from 'vitest';
import {
  buildUserStats,
  liesIn,
  statsQuerySchema,
  type StatsCityInfo,
  type StatsInput,
  type StatsPeriod,
} from './stats.ts';
import type { CalendarVisit } from './trip-calendar.ts';

const [paris, lyon, nice, cologne, bonn] = [1, 2, 3, 4, 5];

function city(cityId: number, name: string, countryCode: string, regionId: number | null) {
  return {
    cityId,
    name,
    nameEn: name,
    countryCode,
    countryName: countryCode === 'FR' ? 'France' : 'Germany',
    regionId,
    regionName: regionId === null ? null : `Region ${regionId}`,
    latitude: 48,
    longitude: 2,
    settlementType: 'city',
    population: null,
    rating: null,
  } satisfies StatsCityInfo;
}

const cities: StatsCityInfo[] = [
  city(paris, 'Paris', 'FR', 11),
  city(lyon, 'Lyon', 'FR', 12),
  city(nice, 'Nice', 'FR', 12),
  city(cologne, 'Köln', 'DE', 21),
  city(bonn, 'Bonn', 'DE', 21),
];

const day = (cityId: number, date: string): CalendarVisit => ({ cityId, date, precision: 'day' });
const month = (cityId: number, date: string): CalendarVisit => ({
  cityId,
  date: `${date}-01`,
  precision: 'month',
});
const year = (cityId: number, value: number): CalendarVisit => ({
  cityId,
  date: `${value}-01-01`,
  precision: 'year',
});
const undated = (cityId: number): CalendarVisit => ({ cityId, date: null, precision: 'none' });

function input(visits: CalendarVisit[], livedCityIds: number[] = []): StatsInput {
  return { visits, livedCityIds, cities, registeredOn: '2026-03-01', today: '2026-11-20' };
}

const all = null;
const year2026: StatsPeriod = { from: '2026-01-01', to: '2026-12-31' };
const may2026: StatsPeriod = { from: '2026-05-01', to: '2026-05-31' };

describe('summary statistics (FR-STAT-001)', () => {
  it('counts 2 cities, 1 country and 4 visits for 3 visits to Paris and 1 to Lyon', () => {
    const visits = [day(paris, '2026-05-01'), day(paris, '2026-05-02'), undated(paris)];
    const stats = buildUserStats(input([...visits, day(lyon, '2026-06-01')]), all);

    expect(stats.totals).toMatchObject({ cities: 2, countries: 1, visits: 4 });
  });

  it('counts a lived-in city as a city and as a separate number, without adding visits', () => {
    const stats = buildUserStats(input([day(paris, '2026-05-01')], [cologne]), all);

    expect(stats.totals).toMatchObject({ cities: 2, countries: 2, visits: 1, livedIn: 1 });
    expect(stats.cities.find((entry) => entry.cityId === cologne)).toMatchObject({
      visits: 0,
      livedIn: true,
    });
  });

  it('counts first-level regions once, and none for a country without regions', () => {
    const vatican = { ...city(99, 'Vatican City', 'VA', null), countryName: 'Vatican City' };
    const stats = buildUserStats(
      {
        ...input([day(lyon, '2026-05-01'), day(nice, '2026-05-02'), day(99, '2026-05-03')]),
        cities: [...cities, vatican],
      },
      all,
    );

    expect(stats.totals.regions).toBe(1);
    expect(stats.totals.countries).toBe(2);
  });
});

describe('statistics for a period (FR-STAT-007)', () => {
  it('counts a visit only when its whole date lies in the period', () => {
    expect(liesIn(day(paris, '2026-05-31'), may2026)).toBe(true);
    expect(liesIn(month(paris, '2026-05'), may2026)).toBe(true);
    expect(liesIn(month(paris, '2026-05'), { from: '2026-05-01', to: '2026-05-15' })).toBe(false);
    expect(liesIn(year(paris, 2026), year2026)).toBe(true);
    expect(liesIn(year(paris, 2026), may2026)).toBe(false);
  });

  it('leaves out undated visits and lived-in cities (BR-012, BR-016)', () => {
    const visits = [undated(paris), day(lyon, '2026-05-10')];
    const stats = buildUserStats(input(visits, [cologne]), year2026);

    expect(stats.totals).toMatchObject({ visits: 1, cities: 1, countries: 1, livedIn: 0 });
  });

  it('reports the visits that may lie in the period but are not counted in it', () => {
    const visits = [month(paris, '2026-05'), year(lyon, 2026), day(nice, '2026-05-10')];
    const firstHalfOfMay = { from: '2026-05-01', to: '2026-05-15' };

    const stats = buildUserStats(input(visits), firstHalfOfMay);

    expect(stats.totals.visits).toBe(1);
    expect(stats.unplaced).toEqual({ undated: 0, imprecise: 2 });
  });

  it('reports undated visits only for a period that starts before the registration', () => {
    const visits = [undated(paris), undated(lyon), day(nice, '2026-05-10')];

    expect(buildUserStats(input(visits), year2026).unplaced.undated).toBe(2);
    expect(buildUserStats(input(visits), may2026).unplaced.undated).toBe(0);
  });

  it('groups the visits of the period by day, by month and by year', () => {
    const visits = [
      day(paris, '2026-05-02'),
      day(lyon, '2026-05-02'),
      month(nice, '2026-07'),
      year(bonn, 2026),
      day(cologne, '2025-12-31'),
    ];

    const stats = buildUserStats(input(visits), year2026);

    expect(stats.days).toEqual([{ date: '2026-05-02', cityIds: [paris, lyon] }]);
    expect(stats.months).toEqual([{ month: '2026-07', cityIds: [nice] }]);
    expect(stats.years).toEqual([{ year: 2026, cityIds: [bonn] }]);
    expect(stats.totals.travelDays).toBe(1);
  });

  it('lists the most visited cities and countries first', () => {
    const visits = [
      day(bonn, '2026-05-01'),
      day(cologne, '2026-05-02'),
      day(cologne, '2026-05-03'),
      day(paris, '2026-05-04'),
      day(lyon, '2026-05-05'),
      day(nice, '2026-05-06'),
    ];

    const stats = buildUserStats(input(visits), may2026);

    expect(stats.cities.map((entry) => entry.name)).toEqual([
      'Köln',
      'Bonn',
      'Lyon',
      'Nice',
      'Paris',
    ]);
    expect(stats.countries).toEqual([
      { code: 'FR', name: 'France', cities: 3, visits: 3, isNew: true },
      { code: 'DE', name: 'Germany', cities: 2, visits: 3, isNew: true },
    ]);
  });
});

describe('new cities and countries in a period (FR-STAT-007)', () => {
  it('counts a city whose first visit lies in the period', () => {
    const visits = [day(paris, '2026-05-10'), day(paris, '2026-08-01')];

    const stats = buildUserStats(input(visits), may2026);

    expect(stats.totals.newCities).toBe(1);
    expect(stats.cities[0]?.isNew).toBe(true);
  });

  it('does not count a city visited before, undated, or lived in', () => {
    const visits = [
      day(paris, '2026-04-30'),
      day(paris, '2026-05-10'),
      undated(lyon),
      day(lyon, '2026-05-11'),
      day(cologne, '2026-05-12'),
    ];

    const stats = buildUserStats(input(visits, [cologne]), may2026);

    expect(stats.totals.newCities).toBe(0);
  });

  it('does not count a city whose visit with only a year may be earlier', () => {
    const stats = buildUserStats(input([year(paris, 2026), day(paris, '2026-05-10')]), may2026);

    expect(stats.totals.newCities).toBe(0);
  });

  it('counts a country only when none of its cities is known from before', () => {
    const visits = [day(paris, '2026-04-01'), day(lyon, '2026-05-10'), day(cologne, '2026-05-11')];

    const stats = buildUserStats(input(visits), may2026);

    expect(stats.totals.newCities).toBe(2);
    expect(stats.totals.newCountries).toBe(1);
    expect(stats.countries.find((country) => country.code === 'DE')?.isNew).toBe(true);
    expect(stats.countries.find((country) => country.code === 'FR')?.isNew).toBe(false);
  });

  it('has no new cities or countries for all time', () => {
    const stats = buildUserStats(input([day(paris, '2026-05-10')]), all);

    expect(stats.totals.newCities).toBeNull();
    expect(stats.totals.newCountries).toBeNull();
    expect(stats.cities[0]?.isNew).toBe(false);
  });
});

describe('records of a period (FR-STAT-007)', () => {
  it('finds the day with the most cities, the latest of equal ones', () => {
    const visits = [
      day(paris, '2026-05-01'),
      day(paris, '2026-05-01'),
      day(lyon, '2026-05-01'),
      day(nice, '2026-05-20'),
      day(lyon, '2026-05-20'),
      day(cologne, '2026-05-25'),
    ];

    const { busiestDay } = buildUserStats(input(visits), may2026).records;

    expect(busiestDay).toEqual({ date: '2026-05-20', cities: 2, days: 2 });
  });

  it('finds the longest run of days in a row with visits', () => {
    const dates = ['2026-04-29', '2026-04-30', '2026-05-01', '2026-05-03', '2026-05-04'];

    const stats = buildUserStats(input(dates.map((date) => day(paris, date))), year2026);

    expect(stats.records.longestStreak).toEqual({
      from: '2026-04-29',
      to: '2026-05-01',
      days: 3,
    });
  });

  it('has no streak without two days in a row', () => {
    const visits = [day(paris, '2026-05-01'), day(paris, '2026-05-03')];

    expect(buildUserStats(input(visits), year2026).records.longestStreak).toBeNull();
  });

  it('finds the busiest month only when the visits fall in more than one month', () => {
    const visits = [day(paris, '2026-05-01'), month(lyon, '2026-05'), day(nice, '2026-06-01')];

    expect(buildUserStats(input(visits), year2026).records.busiestMonth).toEqual({
      month: '2026-05',
      visits: 2,
    });
    expect(buildUserStats(input(visits), may2026).records.busiestMonth).toBeNull();
  });
});

describe('history and calendar of the statistics (FR-STAT-003, FR-STAT-007)', () => {
  it('counts all visits by month and by year, whatever the period', () => {
    const visits = [
      day(paris, '2025-05-01'),
      month(lyon, '2025-05'),
      year(nice, 2024),
      undated(bonn),
      day(cologne, '2026-01-02'),
    ];

    const { history } = buildUserStats(input(visits), may2026);

    expect(history).toEqual({
      months: [
        { month: '2025-05', visits: 2 },
        { month: '2026-01', visits: 1 },
      ],
      years: [{ year: 2024, visits: 1 }],
      undated: 1,
    });
  });

  it('starts the calendar as the trip calendar does (FR-STAT-003)', () => {
    const visits = [undated(paris), day(lyon, '2026-05-10')];

    expect(buildUserStats(input(visits), all).calendarFrom).toBe('2026-03-01');
  });

  it('has no calendar when it would start after today', () => {
    const visits = [year(paris, 2026)];

    expect(buildUserStats(input(visits), all).calendarFrom).toBeNull();
  });
});

describe('statistics query (FR-STAT-007)', () => {
  it('takes both ends of a period, or neither', () => {
    expect(statsQuerySchema.safeParse({}).success).toBe(true);
    expect(statsQuerySchema.safeParse({ from: '2026-01-01', to: '2026-12-31' }).success).toBe(true);
    expect(statsQuerySchema.safeParse({ from: '2026-01-01' }).success).toBe(false);
  });

  it('rejects a period that ends before it starts, or a day not in the calendar', () => {
    expect(statsQuerySchema.safeParse({ from: '2026-02-01', to: '2026-01-31' }).success).toBe(
      false,
    );
    expect(statsQuerySchema.safeParse({ from: '2026-02-30', to: '2026-03-01' }).success).toBe(
      false,
    );
  });
});
