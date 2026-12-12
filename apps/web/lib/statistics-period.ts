import { statisticsQuerySchema } from '@flanr/shared';

/** The days of a period of the statistics; a missing day leaves the period open at that end. */
export interface StatisticsPeriod {
  from?: string;
  to?: string;
}

/** The ready periods of the statistics (FR-STAT-007); `all` is the default. */
export const periodPresets = ['all', 'month', 'year', 'lastYear', 'threeYears'] as const;

export type PeriodPreset = (typeof periodPresets)[number];

/**
 * The days of a ready period, given today as YYYY-MM-DD. A period that runs to today leaves `to`
 * out, so that the address stays the same all day and the API ends it on its own today.
 */
export function presetPeriod(preset: PeriodPreset, today: string): StatisticsPeriod {
  const year = Number(today.slice(0, 4));
  switch (preset) {
    case 'all':
      return {};
    case 'month':
      return { from: `${today.slice(0, 7)}-01` };
    case 'year':
      return { from: `${year}-01-01` };
    case 'lastYear':
      return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` };
    case 'threeYears':
      // The current year and the two before it, so that whole years count.
      return { from: `${year - 2}-01-01` };
  }
}

/** The ready period that a period is, or null for any other range. */
export function presetOf(period: StatisticsPeriod, today: string): PeriodPreset | null {
  return (
    periodPresets.find((preset) => {
      const candidate = presetPeriod(preset, today);
      return candidate.from === period.from && candidate.to === period.to;
    }) ?? null
  );
}

/** The period in the page's address; an invalid one falls back to all time. */
export function periodFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): StatisticsPeriod {
  const read = (key: string) => (typeof params[key] === 'string' ? params[key] : undefined);
  const parsed = statisticsQuerySchema.safeParse({ from: read('from'), to: read('to') });
  if (!parsed.success) return {};
  const { from, to } = parsed.data;
  return { ...(from ? { from } : {}), ...(to ? { to } : {}) };
}

/** The address of the statistics for a period. */
export function periodHref(path: string, period: StatisticsPeriod): string {
  const query = new URLSearchParams();
  if (period.from) query.set('from', period.from);
  if (period.to) query.set('to', period.to);
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}

/** Today in the browser's time zone, as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
