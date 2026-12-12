import { z } from 'zod';
import type { CalendarVisit } from './trip-calendar.ts';
import { tripCalendarSchema } from './trip-calendar.ts';

/** The earliest day any period can start on: before every visit Flanr can hold. */
const beginning = '0000-01-01';

const isoDayPattern = /^\d{4}-\d{2}-\d{2}$/;

/** Whether the text is a YYYY-MM-DD day that exists, unlike 2025-02-30. */
function isCalendarDay(value: string): boolean {
  if (!isoDayPattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** A day as YYYY-MM-DD that exists in the calendar. */
export const isoDaySchema = z
  .string()
  .regex(isoDayPattern, { message: 'Use YYYY-MM-DD' })
  .refine(isCalendarDay, { message: 'Not a date in the calendar' });

/**
 * The period of the statistics (FR-STAT-007). Without `from` it starts at the beginning, without
 * `to` it ends today; without both it is all time.
 */
export const statisticsQuerySchema = z
  .object({ from: isoDaySchema.optional(), to: isoDaySchema.optional() })
  .refine(({ from, to }) => from === undefined || to === undefined || from <= to, {
    message: 'The period must not end before it starts',
    path: ['to'],
  });

export type StatisticsQuery = z.infer<typeof statisticsQuerySchema>;

const countSchema = z.number().int().min(0);

/** A visited city as the statistics show it, with its visits in the period. */
export const statisticsCitySchema = z.object({
  id: z.number().int(),
  name: z.string(),
  countryCode: z.string(),
  /** The first-level region; null in countries without regions. */
  region: z.string().nullable(),
  visits: countSchema,
  /** Whether the user lived in the city; only in all time (BR-016). */
  livedIn: z.boolean(),
});

export type StatisticsCity = z.infer<typeof statisticsCitySchema>;

/** The statistics of a user for a period (FR-STAT-001…003, FR-STAT-007). */
export const userStatisticsSchema = z.object({
  period: z.object({
    /** The first day; null when the period starts at the beginning. */
    from: z.string().nullable(),
    /** The last day. */
    to: z.string(),
    /** Whether the period is all time, the only one that counts undated visits and lived-in cities. */
    allTime: z.boolean(),
  }),
  summary: z.object({
    cities: countSchema,
    countries: countSchema,
    visits: countSchema,
    /** Days with at least one visit with a day. */
    travelDays: countSchema,
    /** Lived-in cities, which are also among the cities; null when the period is not all time. */
    livedInCities: countSchema.nullable(),
  }),
  /** Countries with most cities first, each with its regions in the same order (FR-STAT-002). */
  countries: z.array(
    z.object({
      code: z.string(),
      name: z.string(),
      cities: countSchema,
      visits: countSchema,
      regions: z.array(
        z.object({ name: z.string().nullable(), cities: countSchema, visits: countSchema }),
      ),
    }),
  ),
  /** The cities of the period, most visits first. */
  cities: z.array(statisticsCitySchema),
  /**
   * The trip calendar within the period (FR-STAT-003). `visitsBefore` counts the visits of the
   * period that are not on it: those with a less exact date and those before its first day.
   */
  calendar: tripCalendarSchema,
  /** Visits that may lie in the period but do not count, as their date is not exact enough. */
  notCounted: countSchema,
});

export type UserStatistics = z.infer<typeof userStatisticsSchema>;

/** What the statistics know of a city. */
export interface StatisticsCityInfo {
  id: number;
  name: string;
  country: { code: string; name: string };
  region: string | null;
}

export interface StatisticsInput {
  visits: CalendarVisit[];
  livedCityIds: number[];
  /** Every city of the visits and the lived-in cities. */
  cities: StatisticsCityInfo[];
  registeredOn: string;
  /** Today as YYYY-MM-DD, see latestToday. */
  today: string;
  period: StatisticsQuery;
}

/** The days a visit may lie on, both included. */
interface DayRange {
  start: string;
  end: string;
}

const dayMs = 24 * 60 * 60 * 1000;

function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * dayMs).toISOString().slice(0, 10);
}

function lastDayOfMonth(start: string): string {
  const [year = 0, month = 1] = start.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

/**
 * The days a visit may lie on. An undated visit lies anywhere before the registration (BR-002).
 */
export function visitDayRange(visit: CalendarVisit, registeredOn: string): DayRange {
  if (visit.precision === 'none' || visit.date === null) {
    return { start: beginning, end: addDays(registeredOn, -1) };
  }
  switch (visit.precision) {
    case 'day':
      return { start: visit.date, end: visit.date };
    case 'month':
      return { start: visit.date, end: lastDayOfMonth(visit.date) };
    case 'year':
      return { start: visit.date, end: `${visit.date.slice(0, 4)}-12-31` };
  }
}

const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b));

/**
 * The first day of the trip calendar within a period: the latest of the period's start, or the
 * earliest day a visit may lie on when the period starts at the beginning, and the day after
 * every visit that may lie in the period without a day (FR-STAT-003, FR-STAT-007). Null when
 * there is nothing to show.
 */
function calendarStart(
  from: string | null,
  ranges: DayRange[],
  uncertain: DayRange[],
): string | null {
  const candidates = uncertain.map((range) => addDays(range.end, 1));
  if (from !== null) candidates.push(from);
  else if (ranges.length > 0)
    candidates.push(ranges.map((range) => range.start).reduce((a, b) => (a < b ? a : b)));
  return candidates.length === 0 ? null : latest(candidates);
}

function byCountThenName<T extends { cities: number; visits: number }>(
  name: (item: T) => string,
): (a: T, b: T) => number {
  return (a, b) => b.cities - a.cities || b.visits - a.visits || name(a).localeCompare(name(b));
}

/** The countries of the cities with their regions (FR-STAT-002). */
function countriesOf(
  cities: StatisticsCity[],
  infoById: Map<number, StatisticsCityInfo>,
): UserStatistics['countries'] {
  const countries = new Map<string, UserStatistics['countries'][number]>();
  for (const city of cities) {
    const country = infoById.get(city.id)?.country ?? { code: city.countryCode, name: '' };
    const entry = countries.get(country.code) ?? {
      code: country.code,
      name: country.name,
      cities: 0,
      visits: 0,
      regions: [],
    };
    entry.cities += 1;
    entry.visits += city.visits;
    let region = entry.regions.find((candidate) => candidate.name === city.region);
    if (!region) {
      region = { name: city.region, cities: 0, visits: 0 };
      entry.regions.push(region);
    }
    region.cities += 1;
    region.visits += city.visits;
    countries.set(country.code, entry);
  }
  const sorted = [...countries.values()].sort(byCountThenName((country) => country.name));
  for (const country of sorted)
    country.regions.sort(byCountThenName((region) => region.name ?? ''));
  return sorted;
}

/** The statistics of a user for a period (FR-STAT-001…004, FR-STAT-007). */
export function buildStatistics(input: StatisticsInput): UserStatistics {
  const from = input.period.from ?? null;
  const to = input.period.to ?? input.today;
  const allTime = from === null && to >= input.today;
  const periodStart = from ?? beginning;

  const counted: CalendarVisit[] = [];
  const ranges: DayRange[] = [];
  const uncertain: DayRange[] = [];
  let notCounted = 0;
  for (const visit of input.visits) {
    const range = visitDayRange(visit, input.registeredOn);
    if (range.end < periodStart || range.start > to) continue;
    ranges.push(range);
    const inside = range.start >= periodStart && range.end <= to;
    if (inside) counted.push(visit);
    else notCounted += 1;
    if (visit.precision !== 'day') uncertain.push(range);
  }

  const visitsByCity = new Map<number, number>();
  for (const visit of counted) {
    visitsByCity.set(visit.cityId, (visitsByCity.get(visit.cityId) ?? 0) + 1);
  }
  const lived = new Set(allTime ? input.livedCityIds : []);
  const infoById = new Map(input.cities.map((city) => [city.id, city]));
  const cities = [...new Set([...visitsByCity.keys(), ...lived])]
    .flatMap((id): StatisticsCity[] => {
      const info = infoById.get(id);
      if (!info) return [];
      return [
        {
          id,
          name: info.name,
          countryCode: info.country.code,
          region: info.region,
          visits: visitsByCity.get(id) ?? 0,
          livedIn: lived.has(id),
        },
      ];
    })
    .sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name));

  const dayVisits = counted.filter((visit) => visit.precision === 'day' && visit.date !== null);
  const dated = dayVisits.map((visit) => visit.date as string);
  const start = calendarStart(from, ranges, uncertain);
  const calendarFrom = start !== null && start <= to ? start : null;
  const byDay = new Map<string, number[]>();
  for (const visit of dayVisits) {
    const date = visit.date as string;
    if (calendarFrom === null || date < calendarFrom) continue;
    byDay.set(date, [...(byDay.get(date) ?? []), visit.cityId]);
  }
  const days = [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, cityIds]) => ({ date, cityIds }));
  const placed = days.reduce((sum, day) => sum + day.cityIds.length, 0);

  const countries = countriesOf(cities, infoById);
  return {
    period: { from, to, allTime },
    summary: {
      cities: cities.length,
      countries: countries.length,
      visits: counted.length,
      travelDays: new Set(dated).size,
      livedInCities: allTime ? lived.size : null,
    },
    countries,
    cities,
    calendar: { from: calendarFrom, to, days, visitsBefore: counted.length - placed },
    notCounted,
  };
}
