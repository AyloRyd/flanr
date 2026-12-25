import { nextDay } from '@flanr/shared';

/** A day of the trip calendar (FR-STAT-003). */
export interface GridDay {
  /** YYYY-MM-DD. */
  date: string;
  /** Whether the calendar covers the day, so that a day without visits really had none. */
  covered: boolean;
  /** One entry per visit that day; empty on a day the calendar does not cover. */
  cityIds: number[];
  /** How strongly the day is coloured: 0 without visits, 4 from four visits on. */
  level: 0 | 1 | 2 | 3 | 4;
}

/** A week from Monday to Sunday; null for its days outside the range. */
export type GridWeek = (GridDay | null)[];

export interface WeekGrid {
  weeks: GridWeek[];
  /** The week in which each month of the range starts, for the labels. */
  monthStarts: { month: string; week: number }[];
}

/** Monday is 0: getUTCDay counts from Sunday. */
const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;

export function visitLevel(visits: number): GridDay['level'] {
  return Math.min(visits, 4) as GridDay['level'];
}

/**
 * The days from `from` to `to` in weeks from Monday to Sunday, as the GitHub contribution graph
 * shows them. The visits of a day are placed only from `coveredFrom` on, the first day of the
 * trip calendar; before it a day without visits may have had undated ones (FR-STAT-003).
 */
export function weekGrid(
  from: string,
  to: string,
  visits: ReadonlyMap<string, number[]>,
  coveredFrom: string | null,
): WeekGrid {
  const weeks: GridWeek[] = [Array.from({ length: weekday(from) }, () => null)];
  const monthStarts: WeekGrid['monthStarts'] = [];
  for (let date = from; date <= to; date = nextDay(date)) {
    let week = weeks.at(-1) ?? [];
    if (week.length === 7) weeks.push((week = []));
    if (date === from || date.endsWith('-01')) {
      monthStarts.push({ month: date.slice(0, 7), week: weeks.length - 1 });
    }
    const covered = coveredFrom !== null && date >= coveredFrom;
    const cityIds = (covered && visits.get(date)) || [];
    week.push({ date, covered, cityIds, level: visitLevel(cityIds.length) });
  }
  const last = weeks.at(-1);
  while (last && last.length < 7) last.push(null);
  return { weeks, monthStarts };
}
