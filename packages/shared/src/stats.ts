import { z } from 'zod';
import { settlementTypeSchema } from './city-search.ts';
import type { SettlementType } from './city-tiles.ts';
import { tripCalendarStart, type CalendarVisit } from './trip-calendar.ts';
import { parseVisitDate } from './visit.ts';

/**
 * Statistics of a user's travel over a period they choose (FR-STAT-001…004, FR-STAT-007).
 * A period runs from its first day to its last; without one the statistics cover all time.
 */

/** A day that exists in the calendar, as YYYY-MM-DD. */
export const isoDaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use YYYY-MM-DD' })
  .refine((value) => parseVisitDate(value) !== null, { message: 'Not a date in the calendar' });

/** Both ends of a period, or neither for all time. */
export const statsQuerySchema = z
  .object({ from: isoDaySchema.optional(), to: isoDaySchema.optional() })
  .refine((query) => (query.from === undefined) === (query.to === undefined), {
    message: 'Give both from and to for a period, or neither for all time.',
    path: ['to'],
  })
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: 'The period ends before it starts.',
    path: ['to'],
  });

/** A period of the statistics: its first and its last day, both counted, as YYYY-MM-DD. */
export interface StatsPeriod {
  from: string;
  to: string;
}

/** The period a statistics query asks for; null for all time. */
export function statsPeriodOf(query: {
  from?: string | undefined;
  to?: string | undefined;
}): StatsPeriod | null {
  return query.from && query.to ? { from: query.from, to: query.to } : null;
}

const cityIdsSchema = z.array(z.number().int());

/** A city as the statistics show it, with what the user did there in the period. */
export const statsCitySchema = z.object({
  cityId: z.number().int(),
  /** The local name. */
  name: z.string(),
  /** The English name, so that the city can be found by either. */
  nameEn: z.string(),
  countryCode: z.string(),
  /** The English name of the first-level region; null in countries without regions. */
  regionName: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  settlementType: settlementTypeSchema,
  population: z.number().int().nullable(),
  /** Visits in the period; for all time undated ones too. Zero for a lived-in city without visits. */
  visits: z.number().int().min(0),
  /** A lived-in city, which counts only for all time (BR-016). */
  livedIn: z.boolean(),
  /** First visited in the period: the user has no visit to it before (always false for all time). */
  isNew: z.boolean(),
  /** The user's subjective rating; null if the user has not rated the city. */
  rating: z.number().nullable(),
});

export type StatsCity = z.infer<typeof statsCitySchema>;

/** A country with the user's cities and visits in it in the period (FR-STAT-002). */
export const statsCountrySchema = z.object({
  code: z.string(),
  /** The English name. */
  name: z.string(),
  cities: z.number().int().min(0),
  visits: z.number().int().min(0),
  /** First visited in the period: no city of the country is known from before it. */
  isNew: z.boolean(),
});

export type StatsCountry = z.infer<typeof statsCountrySchema>;

/** A user's statistics for a period, and the whole dated history to choose periods from. */
export const userStatsSchema = z.object({
  /** The period they cover; both null for all time. */
  period: z.object({ from: z.string().nullable(), to: z.string().nullable() }),
  totals: z.object({
    visits: z.number().int().min(0),
    cities: z.number().int().min(0),
    countries: z.number().int().min(0),
    /** First-level regions. Countries without regions add none. */
    regions: z.number().int().min(0),
    /** Days with at least one visit that has a day. */
    travelDays: z.number().int().min(0),
    /** Lived-in cities, which count as cities too (FR-STAT-001); none in a period (BR-016). */
    livedIn: z.number().int().min(0),
    /** Cities and countries first visited in the period; null for all time. */
    newCities: z.number().int().min(0).nullable(),
    newCountries: z.number().int().min(0).nullable(),
  }),
  /**
   * Visits that may lie in the period but are not counted in it (BR-012): the undated ones when
   * the period starts before the registration, before which they lie (BR-002), and the ones with
   * a month or year that reaches beyond the period. None for all time.
   */
  unplaced: z.object({
    undated: z.number().int().min(0),
    imprecise: z.number().int().min(0),
  }),
  /** The cities of the period, the most visited first. */
  cities: z.array(statsCitySchema),
  /** The countries of the period, the most visited first. */
  countries: z.array(statsCountrySchema),
  /** The visits with a day, by day, oldest first; a city visited twice that day is in it twice. */
  days: z.array(z.object({ date: z.string(), cityIds: cityIdsSchema })),
  /** The visits with only a month, by month as YYYY-MM, oldest first. */
  months: z.array(z.object({ month: z.string(), cityIds: cityIdsSchema })),
  /** The visits with only a year, by year, oldest first. */
  years: z.array(z.object({ year: z.number().int(), cityIds: cityIdsSchema })),
  records: z.object({
    /** The day with the most cities; of several such days the latest, with how many there are. */
    busiestDay: z
      .object({ date: z.string(), cities: z.number().int(), days: z.number().int() })
      .nullable(),
    /** The most days in a row with visits, from two days on; of several such runs the latest. */
    longestStreak: z
      .object({ from: z.string(), to: z.string(), days: z.number().int() })
      .nullable(),
    /** The month with the most visits, when the visits fall in more than one month. */
    busiestMonth: z.object({ month: z.string(), visits: z.number().int() }).nullable(),
  }),
  /** All visits of the user whatever the period, for choosing one. */
  history: z.object({
    /** Visits with a day or a month, by month as YYYY-MM, oldest first. */
    months: z.array(z.object({ month: z.string(), visits: z.number().int() })),
    /** Visits with only a year, by year, oldest first. */
    years: z.array(z.object({ year: z.number().int(), visits: z.number().int() })),
    undated: z.number().int().min(0),
  }),
  /** The first day of the trip calendar (FR-STAT-003); null when it is not shown. */
  calendarFrom: z.string().nullable(),
});

export type UserStats = z.infer<typeof userStatsSchema>;

/** What the statistics need to know of a city the user visited or lived in. */
export interface StatsCityInfo {
  cityId: number;
  name: string;
  nameEn: string;
  countryCode: string;
  countryName: string;
  regionId: number | null;
  regionName: string | null;
  latitude: number;
  longitude: number;
  settlementType: SettlementType;
  population: number | null;
  rating: number | null;
}

/** Everything about a user that their statistics are built from. */
export interface StatsInput {
  visits: CalendarVisit[];
  livedCityIds: number[];
  /** Every city the user visited or lived in. */
  cities: StatsCityInfo[];
  /** The registration day, as YYYY-MM-DD. */
  registeredOn: string;
  /** Today as YYYY-MM-DD; the calendar is not shown when it would start later. */
  today: string;
}

/** The first and the last day a visit may have taken place on; null for an undated visit. */
export function visitSpan(visit: CalendarVisit): StatsPeriod | null {
  if (visit.date === null || visit.precision === 'none') return null;
  if (visit.precision === 'day') return { from: visit.date, to: visit.date };
  if (visit.precision === 'month') return { from: visit.date, to: lastDayOfMonth(visit.date) };
  return { from: visit.date, to: `${visit.date.slice(0, 4)}-12-31` };
}

/** The last day of the month of `day`, as YYYY-MM-DD. */
export function lastDayOfMonth(day: string): string {
  const [year = 0, month = 1] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

/**
 * Whether a visit counts in a period: its whole date lies inside it (FR-STAT-007). A visit in
 * May 2026 counts for 2026 and for May, but not for the first half of May; an undated visit
 * counts in no period (BR-012).
 */
export function liesIn(visit: CalendarVisit, period: StatsPeriod): boolean {
  const span = visitSpan(visit);
  return span !== null && span.from >= period.from && span.to <= period.to;
}

/** Whether a visit is not counted in a period but may have taken place in it. */
function mayLieIn(visit: CalendarVisit, period: StatsPeriod, registeredOn: string): boolean {
  const span = visitSpan(visit);
  // Undated visits took place before the registration (BR-002).
  if (span === null) return period.from < registeredOn;
  return span.from <= period.to && span.to >= period.from && !liesIn(visit, period);
}

/** The statistics of a user for a period, or for all time when it is null. */
export function buildUserStats(input: StatsInput, period: StatsPeriod | null): UserStats {
  const counted = period ? input.visits.filter((visit) => liesIn(visit, period)) : input.visits;
  // Lived-in cities count as visited, but their periods are not part of time-based statistics.
  const lived = new Set(period ? [] : input.livedCityIds);
  const known = period ? knownBefore(input, period) : null;
  const cities = periodCities(input.cities, counted, lived, known);
  const countries = periodCountries(input.cities, cities, known);
  const days = byDay(counted);

  return {
    period: { from: period?.from ?? null, to: period?.to ?? null },
    totals: {
      visits: counted.length,
      cities: cities.length,
      countries: countries.length,
      regions: countRegions(input.cities, cities),
      travelDays: days.length,
      livedIn: lived.size,
      newCities: period ? cities.filter((city) => city.isNew).length : null,
      newCountries: period ? countries.filter((country) => country.isNew).length : null,
    },
    unplaced: unplaced(input, period),
    cities,
    countries,
    days,
    months: byMonth(counted),
    years: byYear(counted),
    records: {
      busiestDay: busiestDay(days),
      longestStreak: longestStreak(days.map((day) => day.date)),
      busiestMonth: busiestMonth(counted),
    },
    history: history(input.visits),
    calendarFrom: calendarFrom(input),
  };
}

function countRegions(infos: StatsCityInfo[], cities: StatsCity[]): number {
  const inPeriod = new Set(cities.map((city) => city.cityId));
  const regions = infos.flatMap((info) =>
    inPeriod.has(info.cityId) && info.regionId !== null ? [info.regionId] : [],
  );
  return new Set(regions).size;
}

function unplaced(input: StatsInput, period: StatsPeriod | null): UserStats['unplaced'] {
  if (!period) return { undated: 0, imprecise: 0 };
  const visits = input.visits.filter((visit) => mayLieIn(visit, period, input.registeredOn));
  const undated = visits.filter((visit) => visit.precision === 'none').length;
  return { undated, imprecise: visits.length - undated };
}

/**
 * The cities the user may have known before the period starts: lived-in cities, cities with an
 * undated visit and cities with a visit that may be earlier. None of them is new in the period.
 */
function knownBefore(input: StatsInput, period: StatsPeriod): Set<number> {
  const known = new Set(input.livedCityIds);
  for (const visit of input.visits) {
    const span = visitSpan(visit);
    if (span === null || span.from < period.from) known.add(visit.cityId);
  }
  return known;
}

/**
 * The cities of the period with their visits in it, the most visited first. `known` holds the
 * cities known from before the period; it is null for all time, where no city is new.
 */
function periodCities(
  infos: StatsCityInfo[],
  counted: CalendarVisit[],
  lived: Set<number>,
  known: Set<number> | null,
): StatsCity[] {
  const visits = new Map<number, number>();
  for (const visit of counted) visits.set(visit.cityId, (visits.get(visit.cityId) ?? 0) + 1);
  for (const cityId of lived) visits.set(cityId, visits.get(cityId) ?? 0);

  const cities = infos.flatMap((info): StatsCity[] => {
    const count = visits.get(info.cityId);
    if (count === undefined) return [];
    return [
      {
        cityId: info.cityId,
        name: info.name,
        nameEn: info.nameEn,
        countryCode: info.countryCode,
        regionName: info.regionName,
        latitude: info.latitude,
        longitude: info.longitude,
        settlementType: info.settlementType,
        population: info.population,
        visits: count,
        livedIn: lived.has(info.cityId),
        isNew: known !== null && !known.has(info.cityId),
        rating: info.rating,
      },
    ];
  });
  return cities.sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name));
}

/** The countries of the period's cities, the most visited first. */
function periodCountries(
  infos: StatsCityInfo[],
  cities: StatsCity[],
  known: Set<number> | null,
): StatsCountry[] {
  const rows = new Map<string, StatsCountry>();
  for (const city of cities) {
    const row = rows.get(city.countryCode) ?? {
      code: city.countryCode,
      name: infos.find((info) => info.countryCode === city.countryCode)?.countryName ?? '',
      cities: 0,
      visits: 0,
      // A country is new when none of the user's cities in it is known from before the period.
      isNew:
        known !== null &&
        !infos.some((info) => info.countryCode === city.countryCode && known.has(info.cityId)),
    };
    row.cities += 1;
    row.visits += city.visits;
    rows.set(city.countryCode, row);
  }
  return [...rows.values()].sort(
    (a, b) => b.visits - a.visits || b.cities - a.cities || a.name.localeCompare(b.name),
  );
}

function byDay(visits: CalendarVisit[]): UserStats['days'] {
  return grouped(visits, 'day', (date) => date).map(([date, cityIds]) => ({ date, cityIds }));
}

function byMonth(visits: CalendarVisit[]): UserStats['months'] {
  return grouped(visits, 'month', (date) => date.slice(0, 7)).map(([month, cityIds]) => ({
    month,
    cityIds,
  }));
}

function byYear(visits: CalendarVisit[]): UserStats['years'] {
  return grouped(visits, 'year', (date) => date.slice(0, 4)).map(([year, cityIds]) => ({
    year: Number(year),
    cityIds,
  }));
}

/** The cities of the visits with a precision, by a key of their date, in the order of the keys. */
function grouped(
  visits: CalendarVisit[],
  precision: CalendarVisit['precision'],
  keyOf: (date: string) => string,
): [string, number[]][] {
  const groups = new Map<string, number[]>();
  for (const visit of visits) {
    if (visit.precision !== precision || visit.date === null) continue;
    const key = keyOf(visit.date);
    groups.set(key, [...(groups.get(key) ?? []), visit.cityId]);
  }
  return [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}

function busiestDay(days: UserStats['days']): UserStats['records']['busiestDay'] {
  let best: UserStats['records']['busiestDay'] = null;
  for (const day of days) {
    const cities = new Set(day.cityIds).size;
    if (!best || cities > best.cities) best = { date: day.date, cities, days: 1 };
    // Days come oldest first, so of equal days the latest wins.
    else if (cities === best.cities) best = { date: day.date, cities, days: best.days + 1 };
  }
  return best;
}

const dayMs = 24 * 60 * 60 * 1000;

/** The day after `date`, as YYYY-MM-DD. */
export function nextDay(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + dayMs).toISOString().slice(0, 10);
}

/** The longest run of consecutive days among sorted, distinct days. */
function longestStreak(dates: string[]): UserStats['records']['longestStreak'] {
  let best: UserStats['records']['longestStreak'] = null;
  let from = '';
  let length = 0;
  dates.forEach((date, index) => {
    const continues = index > 0 && nextDay(dates[index - 1] ?? '') === date;
    from = continues ? from : date;
    length = continues ? length + 1 : 1;
    if (length >= 2 && (!best || length >= best.days)) best = { from, to: date, days: length };
  });
  return best;
}

function busiestMonth(visits: CalendarVisit[]): UserStats['records']['busiestMonth'] {
  const counts = new Map<string, number>();
  for (const visit of visits) {
    if ((visit.precision !== 'day' && visit.precision !== 'month') || visit.date === null) continue;
    const month = visit.date.slice(0, 7);
    counts.set(month, (counts.get(month) ?? 0) + 1);
  }
  if (counts.size < 2) return null;
  let best: { month: string; visits: number } | null = null;
  for (const [month, count] of [...counts.entries()].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (!best || count >= best.visits) best = { month, visits: count };
  }
  return best;
}

function history(visits: CalendarVisit[]): UserStats['history'] {
  const months = new Map<string, number>();
  const years = new Map<number, number>();
  let undated = 0;
  for (const visit of visits) {
    if (visit.date === null || visit.precision === 'none') undated += 1;
    else if (visit.precision === 'year') {
      const year = Number(visit.date.slice(0, 4));
      years.set(year, (years.get(year) ?? 0) + 1);
    } else {
      const month = visit.date.slice(0, 7);
      months.set(month, (months.get(month) ?? 0) + 1);
    }
  }
  return {
    months: [...months.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([month, count]) => ({ month, visits: count })),
    years: [...years.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, count]) => ({ year, visits: count })),
    undated,
  };
}

function calendarFrom(input: StatsInput): string | null {
  const start = tripCalendarStart(input.visits, input.registeredOn);
  return start !== null && start <= input.today ? start : null;
}
